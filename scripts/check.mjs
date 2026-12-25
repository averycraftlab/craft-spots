#!/usr/bin/env node
/**
 * craft-spots — Headless Chrome Quantitative Visual Self-Check
 * Usage:
 *   node scripts/check.mjs
 *   node scripts/check.mjs --only ai-thinking,empty-inbox --with rocket-launch
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { spots, getSpot, renderSpot } from "../src/index.js";
import { checkDistinctness, decodePng, analyzeCellPixels, evaluateSpotMetrics } from "./measure.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "check-out");

function parseArgs(argv) {
  const args = { only: [], withRefs: [], accent: "#6366F1", variant: "layered" };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--only" && argv[i + 1]) {
      args.only = argv[++i].split(",").map((s) => s.trim()).filter(Boolean);
    } else if (argv[i] === "--with" && argv[i + 1]) {
      args.withRefs = argv[++i].split(",").map((s) => s.trim()).filter(Boolean);
    } else if (argv[i] === "--accent" && argv[i + 1]) {
      args.accent = argv[++i].trim();
    } else if ((argv[i] === "--variant" || argv[i] === "--style") && argv[i + 1]) {
      args.variant = argv[++i].trim();
    }
  }
  return args;
}

function findChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].filter(Boolean);

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

function buildSheetHtml(selectedSpots, { theme, accent, variant, cellW, cellH, cols, active }) {
  const bg = theme === "dark" ? "#09090B" : "#FFFFFF";
  const cardBg = theme === "dark" ? "#111114" : "#FAFAFA";
  const border = theme === "dark" ? "#27272A" : "#E4E4E7";
  const text = theme === "dark" ? "#E4E4E7" : "#18181B";
  const pad = 16;
  const labelH = 22;

  const cards = selectedSpots
    .map((spot) => {
      const svg = renderSpot(spot, {
        theme,
        accent,
        variant,
        trigger: "always",
        width: cellW,
        height: cellH,
        active,
      });
      return `<div class="cell" data-id="${spot.id}">
        <div class="stage">${svg}</div>
        <div class="label">${spot.id}</div>
      </div>`;
    })
    .join("");

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${bg}; color: ${text}; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; padding: ${pad}px; }
  .grid {
    display: grid;
    grid-template-columns: repeat(${cols}, ${cellW}px);
    gap: 12px;
  }
  .cell {
    width: ${cellW}px;
    background: ${cardBg};
    border: 1px solid ${border};
    border-radius: 10px;
    overflow: hidden;
  }
  .stage {
    width: ${cellW}px;
    height: ${cellH}px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: ${bg};
  }
  .label {
    height: ${labelH}px;
    line-height: ${labelH}px;
    text-align: center;
    font-size: 11px;
    font-weight: 500;
    color: ${text};
    border-top: 1px solid ${border};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    padding: 0 6px;
  }
</style>
</head>
<body><div class="grid">${cards}</div></body>
</html>`;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  fs.mkdirSync(OUT_DIR, { recursive: true });

  let selected = spots;
  if (args.only.length > 0) {
    const ids = [...new Set([...args.only, ...args.withRefs])];
    selected = ids.map((id) => {
      const s = getSpot(id);
      if (!s) throw new Error(`Spot not found: ${id}`);
      return s;
    });
  }

  // 1. Distinctness check across entire library
  const distinct = checkDistinctness(spots, renderSpot);

  const executablePath = findChromeExecutable();
  const browser = await chromium.launch({
    headless: true,
    executablePath,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });

  const consoleErrors = [];
  const page = await browser.newPage({ viewport: { width: 1580, height: 900 }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => consoleErrors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });

  const cols = selected.length <= 6 ? Math.max(1, selected.length) : 6;
  const rows = Math.ceil(selected.length / cols);

  // 2. Render LIGHT sheet (240x180) and collect DOM bounding box & animation metrics
  const lightHtml = buildSheetHtml(selected, {
    theme: "light",
    accent: args.accent,
    variant: args.variant,
    cellW: 240,
    cellH: 180,
    cols,
    active: true,
  });
  await page.setViewportSize({
    width: cols * 240 + (cols - 1) * 12 + 32,
    height: Math.min(16000, rows * 204 + (rows - 1) * 12 + 32),
  });
  await page.setContent(lightHtml, { waitUntil: "load" });
  await page.waitForTimeout(120);

  const domMetrics = await page.evaluate(() => {
    const cells = Array.from(document.querySelectorAll(".cell"));
    return cells.map((cell) => {
      const id = cell.getAttribute("data-id");
      const svg = cell.querySelector("svg");
      const stageRect = cell.querySelector(".stage").getBoundingClientRect();
      if (!svg) return { id, runtimeError: "Missing <svg> element" };
      let bbox = null;
      try {
        const b = svg.getBBox();
        bbox = { x: b.x, y: b.y, width: b.width, height: b.height };
      } catch (err) {
        return { id, runtimeError: String(err) };
      }
      const animNodes = svg.querySelectorAll(".cs-anim");
      let activeAnimations = 0;
      for (const el of animNodes) {
        const cs = getComputedStyle(el);
        if (cs.animationName && cs.animationName !== "none") {
          activeAnimations++;
        }
      }
      return {
        id,
        bbox,
        animatedNodes: animNodes.length,
        activeAnimations,
        stageBox: {
          x: Math.round(stageRect.x),
          y: Math.round(stageRect.y),
          width: Math.round(stageRect.width),
          height: Math.round(stageRect.height),
        },
      };
    });
  });

  const lightPngBuf = await page.screenshot({ fullPage: true });
  fs.writeFileSync(path.join(OUT_DIR, "sheet-light.png"), lightPngBuf);
  const lightPng = decodePng(lightPngBuf);

  // 3. Render DARK sheet (240x180)
  const darkHtml = buildSheetHtml(selected, {
    theme: "dark",
    accent: args.accent,
    variant: args.variant,
    cellW: 240,
    cellH: 180,
    cols,
    active: true,
  });
  await page.setContent(darkHtml, { waitUntil: "load" });
  await page.waitForTimeout(120);
  const darkPngBuf = await page.screenshot({ fullPage: true });
  fs.writeFileSync(path.join(OUT_DIR, "sheet-dark.png"), darkPngBuf);
  const darkPng = decodePng(darkPngBuf);

  // 4. Render SMALL sheet (120x90) for small-size legibility check
  const smallCols = Math.min(10, selected.length);
  const smallRows = Math.ceil(selected.length / smallCols);
  const smallHtml = buildSheetHtml(selected, {
    theme: "light",
    accent: args.accent,
    variant: args.variant,
    cellW: 120,
    cellH: 90,
    cols: smallCols,
    active: false,
  });
  await page.setViewportSize({
    width: smallCols * 120 + (smallCols - 1) * 12 + 32,
    height: Math.min(16000, smallRows * 114 + (smallRows - 1) * 12 + 32),
  });
  await page.setContent(smallHtml, { waitUntil: "load" });
  await page.waitForTimeout(80);
  const smallBoxes = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".cell")).map((cell) => {
      const r = cell.querySelector(".stage").getBoundingClientRect();
      return { id: cell.getAttribute("data-id"), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
    })
  );
  const smallPngBuf = await page.screenshot({ fullPage: true });
  const smallPng = decodePng(smallPngBuf);
  const smallBoxMap = new Map(smallBoxes.map((b) => [b.id, b]));

  await browser.close();

  // 5. Evaluate every illustration quantitatively
  const results = domMetrics.map((m) => {
    const lightStats = m.stageBox
      ? analyzeCellPixels(lightPng, m.stageBox.x, m.stageBox.y, m.stageBox.width, m.stageBox.height, { r: 255, g: 255, b: 255 })
      : { visibleRatio: 0, highContrastRatio: 0 };
    const darkStats = m.stageBox
      ? analyzeCellPixels(darkPng, m.stageBox.x, m.stageBox.y, m.stageBox.width, m.stageBox.height, { r: 9, g: 9, b: 11 })
      : { visibleRatio: 0, highContrastRatio: 0 };
    const sb = smallBoxMap.get(m.id);
    const smallStats = sb
      ? analyzeCellPixels(smallPng, sb.x, sb.y, sb.w, sb.h, { r: 255, g: 255, b: 255 })
      : { visibleRatio: 0, highContrastRatio: 0 };

    return {
      ...evaluateSpotMetrics({
        ...m,
        lightVisibleRatio: lightStats.visibleRatio,
        darkVisibleRatio: darkStats.visibleRatio,
        smallVisibleRatio: smallStats.visibleRatio,
      }),
      lightVisibleRatio: lightStats.visibleRatio,
      darkVisibleRatio: darkStats.visibleRatio,
      smallVisibleRatio: smallStats.visibleRatio,
      bbox: m.bbox,
      activeAnimations: m.activeAnimations,
    };
  });

  const passed = results.filter((r) => r.pass).length;
  const failed = results.filter((r) => !r.pass);

  // 6. Write check-out/findings.md
  const mdLines = [
    "# craft-spots Visual Self-Check Findings",
    "",
    `- **Checked**: ${results.length} illustrations (Accent: \`${args.accent}\`)`,
    `- **Passed**: ${passed}/${results.length}`,
    `- **Distinctness (full library)**: ${distinct.uniqueCount}/${distinct.totalCount} unique SVG hashes`,
    `- **Browser Console Errors**: ${consoleErrors.length}`,
    `- **Contact Sheets**: \`check-out/sheet-light.png\`, \`check-out/sheet-dark.png\``,
    "",
  ];

  if (distinct.duplicates.length > 0) {
    mdLines.push("## Duplicate SVG Geometry Detected", "");
    for (const d of distinct.duplicates) {
      mdLines.push(`- \`${d.id}\` duplicates \`${d.duplicateOf}\` (hash ${d.hash})`);
    }
    mdLines.push("");
  }

  if (failed.length > 0) {
    mdLines.push("## Failures", "");
    for (const f of failed) {
      mdLines.push(`- **${f.id}**: ${f.issues.join("; ")}`);
    }
    mdLines.push("");
  } else {
    mdLines.push("## Status: ALL CHECKS PASSED", "");
  }

  mdLines.push("## Sample Metrics (First 12)", "");
  mdLines.push("| ID | BBox (W×H) | Light Vis | Dark Vis | 120×90 Vis | Animations | Status |");
  mdLines.push("| --- | --- | --- | --- | --- | --- | --- |");
  for (const r of results.slice(0, 12)) {
    const dim = r.bbox ? `${r.bbox.width.toFixed(0)}×${r.bbox.height.toFixed(0)}` : "n/a";
    mdLines.push(
      `| \`${r.id}\` | ${dim} | ${(r.lightVisibleRatio * 100).toFixed(1)}% | ${(r.darkVisibleRatio * 100).toFixed(1)}% | ${(r.smallVisibleRatio * 100).toFixed(1)}% | ${r.activeAnimations} | ${r.pass ? "PASS" : "FAIL"} |`
    );
  }

  fs.writeFileSync(path.join(OUT_DIR, "findings.md"), mdLines.join("\n") + "\n");

  console.log(`craft-spots check [${args.variant}]: ${passed}/${results.length} passed | distinct: ${distinct.uniqueCount}/${distinct.totalCount} | console errors: ${consoleErrors.length}`);
  if (failed.length > 0) {
    for (const f of failed) {
      console.error(`  FAIL ${f.id}: ${f.issues.join("; ")}`);
    }
  }
  if (failed.length > 0 || distinct.duplicates.length > 0 || consoleErrors.length > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

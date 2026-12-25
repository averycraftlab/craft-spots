#!/usr/bin/env node
/**
 * craft-spots — Headless Chrome Quantitative Visual Self-Check (v0.3.0)
 * Usage:
 *   node scripts/check.mjs
 *   node scripts/check.mjs --variant notion-ink
 *   node scripts/check.mjs --all-variants
 *   node scripts/check.mjs --only ai-thinking,empty-inbox --with rocket-launch
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { spots, getSpot, renderSpot, STYLES, DEFAULT_VARIANT, getStyleMeta, normalizeVariant } from "../src/index.js";
import { parseHex } from "../src/engine.js";
import { checkDistinctness, decodePng, analyzeCellPixels, evaluateSpotMetrics } from "./measure.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "check-out");

function parseArgs(argv) {
  const args = { only: [], withRefs: [], accent: "#2563EB", variant: DEFAULT_VARIANT, allVariants: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--only" && argv[i + 1]) {
      args.only = argv[++i].split(",").map((s) => s.trim()).filter(Boolean);
    } else if (argv[i] === "--with" && argv[i + 1]) {
      args.withRefs = argv[++i].split(",").map((s) => s.trim()).filter(Boolean);
    } else if (argv[i] === "--accent" && argv[i + 1]) {
      args.accent = argv[++i].trim();
    } else if ((argv[i] === "--variant" || argv[i] === "--style") && argv[i + 1]) {
      args.variant = normalizeVariant(argv[++i].trim());
    } else if (argv[i] === "--all-variants") {
      args.allVariants = true;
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

function buildSheetHtml(selectedSpots, { theme, accent, variant, stageBg, cellW, cellH, cols, active }) {
  const isDark = theme === "dark";
  const bg = stageBg || (isDark ? "#09090B" : "#FFFFFF");
  const cardBg = isDark ? "#111114" : "#FAFAFA";
  const border = isDark ? "#27272A" : "#E4E4E7";
  const text = isDark ? "#E4E4E7" : "#18181B";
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

async function runVariantCheck(page, selected, { variant, accent, writeSheets }) {
  const meta = getStyleMeta(variant);
  const cols = selected.length <= 6 ? Math.max(1, selected.length) : 6;
  const rows = Math.ceil(selected.length / cols);

  const lightBgHex = meta.surface === "dark" ? "#FFFFFF" : meta.bgLight;
  const darkBgHex = meta.bgDark;
  const lightBgRgb = parseHex(lightBgHex);
  const darkBgRgb = parseHex(darkBgHex);

  // 1. LIGHT sheet
  const lightHtml = buildSheetHtml(selected, {
    theme: "light",
    accent,
    variant,
    stageBg: lightBgHex,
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
  await page.waitForTimeout(100);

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
  if (writeSheets) fs.writeFileSync(path.join(OUT_DIR, "sheet-light.png"), lightPngBuf);
  const lightPng = decodePng(lightPngBuf);

  // 2. DARK sheet
  const darkHtml = buildSheetHtml(selected, {
    theme: "dark",
    accent,
    variant,
    stageBg: darkBgHex,
    cellW: 240,
    cellH: 180,
    cols,
    active: true,
  });
  await page.setContent(darkHtml, { waitUntil: "load" });
  await page.waitForTimeout(100);
  const darkPngBuf = await page.screenshot({ fullPage: true });
  if (writeSheets) fs.writeFileSync(path.join(OUT_DIR, "sheet-dark.png"), darkPngBuf);
  const darkPng = decodePng(darkPngBuf);

  // 3. SMALL sheet (120x90) on native surface
  const smallCols = Math.min(10, selected.length);
  const smallRows = Math.ceil(selected.length / smallCols);
  const smallTheme = meta.surface === "dark" ? "dark" : "light";
  const smallBgHex = meta.surface === "dark" ? darkBgHex : lightBgHex;
  const smallBgRgb = parseHex(smallBgHex);
  const smallHtml = buildSheetHtml(selected, {
    theme: smallTheme,
    accent,
    variant,
    stageBg: smallBgHex,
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
  await page.waitForTimeout(70);
  const smallBoxes = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".cell")).map((cell) => {
      const r = cell.querySelector(".stage").getBoundingClientRect();
      return { id: cell.getAttribute("data-id"), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
    })
  );
  const smallPngBuf = await page.screenshot({ fullPage: true });
  const smallPng = decodePng(smallPngBuf);
  const smallBoxMap = new Map(smallBoxes.map((b) => [b.id, b]));

  const results = domMetrics.map((m) => {
    const lightStats = m.stageBox
      ? analyzeCellPixels(lightPng, m.stageBox.x, m.stageBox.y, m.stageBox.width, m.stageBox.height, lightBgRgb)
      : { visibleRatio: 0, highContrastRatio: 0 };
    const darkStats = m.stageBox
      ? analyzeCellPixels(darkPng, m.stageBox.x, m.stageBox.y, m.stageBox.width, m.stageBox.height, darkBgRgb)
      : { visibleRatio: 0, highContrastRatio: 0 };
    const sb = smallBoxMap.get(m.id);
    const smallStats = sb
      ? analyzeCellPixels(smallPng, sb.x, sb.y, sb.w, sb.h, smallBgRgb)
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
  return { variant, results, passed, failed };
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

  const variantsToCheck = args.allVariants ? STYLES.map((s) => s.id) : [args.variant];
  const summaries = [];
  let totalPassed = 0;
  let totalChecked = 0;
  let anyFailure = false;

  for (let i = 0; i < variantsToCheck.length; i++) {
    const v = variantsToCheck[i];
    const res = await runVariantCheck(page, selected, {
      variant: v,
      accent: args.accent,
      writeSheets: i === 0,
    });
    summaries.push(res);
    totalPassed += res.passed;
    totalChecked += res.results.length;
    if (res.failed.length > 0) anyFailure = true;
    console.log(`craft-spots check [${v}]: ${res.passed}/${res.results.length} passed`);
    for (const f of res.failed) {
      console.error(`  FAIL [${v}] ${f.id}: ${f.issues.join("; ")}`);
    }
  }

  await browser.close();

  const mdLines = [
    "# craft-spots Visual Self-Check Findings (v0.3.0)",
    "",
    `- **Variants Checked**: ${variantsToCheck.join(", ")}`,
    `- **Total Passed**: ${totalPassed}/${totalChecked} (Accent: \`${args.accent}\`)`,
    `- **Distinctness (full library)**: ${distinct.uniqueCount}/${distinct.totalCount} unique SVG hashes`,
    `- **Browser Console Errors**: ${consoleErrors.length}`,
    `- **Contact Sheets**: \`check-out/sheet-light.png\`, \`check-out/sheet-dark.png\``,
    "",
    "## Per-Variant Summary",
    "",
    "| Variant | Passed | Failed |",
    "| --- | --- | --- |",
    ...summaries.map((s) => `| \`${s.variant}\` | ${s.passed}/${s.results.length} | ${s.failed.length} |`),
    "",
  ];

  if (distinct.duplicates.length > 0) {
    mdLines.push("## Duplicate SVG Geometry Detected", "");
    for (const d of distinct.duplicates) {
      mdLines.push(`- \`${d.id}\` duplicates \`${d.duplicateOf}\` (hash ${d.hash})`);
    }
    mdLines.push("");
  }

  if (anyFailure) {
    mdLines.push("## Failures", "");
    for (const s of summaries) {
      for (const f of s.failed) {
        mdLines.push(`- **[${s.variant}] ${f.id}**: ${f.issues.join("; ")}`);
      }
    }
    mdLines.push("");
  } else {
    mdLines.push("## Status: ALL CHECKS PASSED", "");
  }

  fs.writeFileSync(path.join(OUT_DIR, "findings.md"), mdLines.join("\n") + "\n");

  console.log(`Total: ${totalPassed}/${totalChecked} passed | distinct: ${distinct.uniqueCount}/${distinct.totalCount} | console errors: ${consoleErrors.length}`);
  if (anyFailure || distinct.duplicates.length > 0 || consoleErrors.length > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

#!/usr/bin/env node
/**
 * craft-spots — Generate hero visual assets via headless Chrome + ffmpeg (v0.3.0):
 *   1. assets/hero-dark-light.png    (1440x680 split light/dark comparison banner)
 *   2. assets/social-preview.png     (1280x640 GitHub social preview card)
 *   3. assets/hero-grid.gif          (12-spot animated grid cycling all 6 styles)
 *   4. assets/skill-blind.png        (1400x660 Skill blind-test comparison)
 *   5. assets/style-showcase.png + docs/style-showcase.png + docs/assets/style-showcase.png
 *      (1440x1140 4 iconic spots × 6 SVG-native big-tech styles)
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { getSpot, renderSpot, STYLES } from "../src/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ASSETS = path.join(ROOT, "assets");
const DOCS = path.join(ROOT, "docs");
const DOCS_ASSETS = path.join(DOCS, "assets");
fs.mkdirSync(ASSETS, { recursive: true });
fs.mkdirSync(DOCS_ASSETS, { recursive: true });

function findChrome() {
  for (const p of [
    process.env.CHROME_PATH,
    "/usr/local/bin/google-chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean)) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

const HERO_12 = [
  { id: "ai-thinking", accent: "#2563EB" },
  { id: "empty-inbox", accent: "#06B6D4" },
  { id: "rocket-launch", accent: "#F43F5E" },
  { id: "agent-workflow", accent: "#6366F1" },
  { id: "no-results", accent: "#F59E0B" },
  { id: "two-factor-shield", accent: "#10B981" },
  { id: "drag-drop-upload", accent: "#2563EB" },
  { id: "invite-team", accent: "#06B6D4" },
  { id: "revenue-chart", accent: "#10B981" },
  { id: "terminal-cli", accent: "#8B5CF6" },
  { id: "error-404", accent: "#F43F5E" },
  { id: "sdk-package", accent: "#D97757" },
];

const SPLIT_6 = [
  { id: "ai-thinking", accent: "#2563EB" },
  { id: "empty-inbox", accent: "#06B6D4" },
  { id: "rocket-launch", accent: "#F43F5E" },
  { id: "two-factor-shield", accent: "#10B981" },
  { id: "revenue-chart", accent: "#F59E0B" },
  { id: "agent-workflow", accent: "#6366F1" },
];

async function main() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: findChrome(),
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });

  // -------------------------------------------------------------------------
  // 1. assets/hero-dark-light.png (1440 x 680)
  // -------------------------------------------------------------------------
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 680 }, deviceScaleFactor: 1 });
    const renderCards = (theme, variant) =>
      SPLIT_6.map(({ id, accent }) => {
        const spot = getSpot(id);
        const svg = renderSpot(spot, { theme, accent, variant, trigger: "none", width: 200, height: 150 });
        return `<div class="card"><div class="stage">${svg}</div><div class="cap">${spot.name}</div></div>`;
      }).join("");

    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"/><style>
      *{box-sizing:border-box;margin:0;padding:0}
      body{width:1440px;height:680px;display:grid;grid-template-columns:1fr 1fr;font-family:Inter,ui-sans-serif,system-ui,sans-serif;overflow:hidden}
      .pane{padding:34px 36px;display:flex;flex-direction:column;gap:20px}
      .light{background:#F8FAFC;color:#0F172A;border-right:1px solid #E2E8F0}
      .dark{background:#0A0B10;color:#F4F4F5}
      .head{display:flex;align-items:center;justify-content:space-between}
      .pill{font-size:13px;font-weight:700;padding:6px 12px;border-radius:999px;letter-spacing:.02em}
      .light .pill{background:#DBEAFE;color:#1D4ED8}
      .dark .pill{background:#1E1B4B;color:#C7D2FE}
      .sub{font-size:13px;opacity:.68;font-family:ui-monospace,monospace}
      .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;flex:1}
      .card{border-radius:14px;overflow:hidden;display:flex;flex-direction:column;border:1px solid}
      .light .card{background:#FFFFFF;border-color:#E2E8F0}
      .dark .card{background:#11131C;border-color:#232738}
      .stage{flex:1;display:flex;align-items:center;justify-content:center;padding:8px}
      .cap{font-size:12px;font-weight:600;text-align:center;padding:8px 6px;border-top:1px solid}
      .light .cap{border-color:#F1F5F9;color:#475569}
      .dark .cap{border-color:#1E2233;color:#94A3B8}
    </style></head><body>
      <section class="pane light">
        <div class="head"><span class="pill">☀ LIGHT · saas-lofi-duotone</span><span class="sub">Atlassian / B2B SaaS</span></div>
        <div class="grid">${renderCards("light", "saas-lofi-duotone")}</div>
      </section>
      <section class="pane dark">
        <div class="head"><span class="pill">☾ DARK · linear-micro-ui</span><span class="sub">Linear / Vercel / Raycast</span></div>
        <div class="grid">${renderCards("dark", "linear-micro-ui")}</div>
      </section>
    </body></html>`);
    await page.waitForTimeout(80);
    await page.screenshot({ path: path.join(ASSETS, "hero-dark-light.png") });
    await page.close();
  }

  // -------------------------------------------------------------------------
  // 2. assets/social-preview.png (1280 x 640)
  // -------------------------------------------------------------------------
  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
    const PREVIEW_6 = [
      { id: "empty-inbox", variant: "notion-ink", theme: "light", bg: "#FDFCFA", border: "#E5E3DD", accent: "#18181B", label: "notion-ink" },
      { id: "ai-thinking", variant: "linear-micro-ui", theme: "dark", bg: "#0A0B10", border: "#232738", accent: "#6366F1", label: "linear-micro-ui" },
      { id: "rocket-launch", variant: "saas-lofi-duotone", theme: "light", bg: "#FFFFFF", border: "#E2E8F0", accent: "#2563EB", label: "saas-lofi-duotone" },
      { id: "agent-workflow", variant: "isometric-vector", theme: "light", bg: "#F8FAFC", border: "#E2E8F0", accent: "#6366F1", label: "isometric-vector" },
      { id: "two-factor-shield", variant: "anthropic-warm", theme: "light", bg: "#FAF8F5", border: "#E8E1D3", accent: "#D97757", label: "anthropic-warm" },
      { id: "sdk-package", variant: "monochrome-glass", theme: "dark", bg: "#0E1016", border: "#262A36", accent: "#FFFFFF", label: "monochrome-glass" },
    ];
    const previewCards = PREVIEW_6.map((item) => {
      const spot = getSpot(item.id);
      const svg = renderSpot(spot, {
        theme: item.theme,
        accent: item.accent,
        variant: item.variant,
        trigger: "none",
        width: 184,
        height: 138,
        scopeId: "cs-soc-" + item.variant,
      });
      const capColor = item.theme === "dark" ? "#A1A1AA" : "#475569";
      return `<div class="tile" style="background:${item.bg};border-color:${item.border}">${svg}<span style="color:${capColor}">${item.label}</span></div>`;
    }).join("");

    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"/><style>
      *{box-sizing:border-box;margin:0;padding:0}
      body{
        width:1280px;height:640px;
        background:radial-gradient(circle at 80% 18%, rgba(37,99,235,0.16), transparent 46%),
                   radial-gradient(circle at 14% 88%, rgba(217,119,87,0.12), transparent 44%),
                   #090A0F;
        color:#FAFAFA;
        font-family:Inter,ui-sans-serif,system-ui,sans-serif;
        display:grid;
        grid-template-columns:1.02fr 1.12fr;
        align-items:center;
        padding:48px 54px;
        gap:34px;
        overflow:hidden;
      }
      .badge{display:inline-block;padding:6px 13px;border-radius:999px;background:rgba(37,99,235,0.18);border:1px solid rgba(96,165,250,0.42);color:#93C5FD;font-size:12.5px;font-weight:700;margin-bottom:18px;letter-spacing:.02em}
      h1{font-size:52px;font-weight:800;letter-spacing:-0.035em;line-height:1.06;margin-bottom:16px}
      p{font-size:18px;line-height:1.55;color:#A1A1AA;margin-bottom:24px;max-width:490px}
      .pills{display:flex;gap:8px;flex-wrap:wrap}
      .pill{font-size:12.5px;font-weight:600;padding:6px 12px;border-radius:8px;background:#141620;border:1px solid #262A3B;color:#E4E4E7}
      .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
      .tile{border:1px solid;border-radius:14px;padding:8px 6px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}
      .tile span{font-size:10.5px;font-family:ui-monospace,monospace;font-weight:600}
    </style></head><body>
      <div>
        <div class="badge">✦ 108 SPOTS × 6 BIG-TECH STYLES = 648 ANIMATED SVGS</div>
        <h1>craft-spots</h1>
        <p>SVG-native animated UI spot illustrations in 6 production big-tech styles — plus the Agent Skill &amp; headless-Chrome QA that draws more.</p>
        <div class="pills">
          <span class="pill">6 SVG-Native Styles</span>
          <span class="pill">React · Vue · Svelte · WC</span>
          <span class="pill">Claude / Cursor Skill</span>
          <span class="pill">MIT</span>
        </div>
      </div>
      <div class="grid">${previewCards}</div>
    </body></html>`);
    await page.waitForTimeout(80);
    await page.screenshot({ path: path.join(ASSETS, "social-preview.png") });
    await page.close();
  }

  // -------------------------------------------------------------------------
  // 3. assets/hero-grid.gif (960 x 560, 4x3 animated grid cycling all 6 styles)
  // -------------------------------------------------------------------------
  {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "craft-spots-gif-"));
    const page = await browser.newPage({ viewport: { width: 960, height: 560 }, deviceScaleFactor: 2 });
    const framesPerStyle = 12;
    let frameIndex = 0;

    for (const style of STYLES) {
      const dark = style.surface === "dark";
      const pageBg = style.id === "monochrome-glass"
        ? "radial-gradient(circle at 50% 42%, #242834 0%, #141720 58%, #0E1016 100%)"
        : (dark ? style.bgDark : "#F8FAFC");
      const cellBg = dark
        ? (style.id === "monochrome-glass" ? "rgba(255,255,255,0.04)" : "#12141C")
        : style.bgLight;
      const cellBorder = dark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.08)";
      const labelColor = dark ? "#E2E8F0" : "#334155";
      const cards = HERO_12.map(({ id, accent }) => {
        const spot = getSpot(id);
        const svg = renderSpot(spot, {
          theme: dark ? "dark" : "light",
          accent: style.id === "anthropic-warm" ? "#D97757" : accent,
          variant: style.id,
          trigger: "always",
          width: 204,
          height: 153,
          scopeId: "hero-" + style.id + "-" + id,
        });
        return `<div class="cell">${svg}<div class="lbl">${spot.name}</div></div>`;
      }).join("");

      await page.setContent(`<!doctype html><html><head><meta charset="utf-8"/><style>
        *{box-sizing:border-box;margin:0;padding:0}
        body{width:960px;height:560px;background:${pageBg};padding:14px 18px 16px;font-family:Inter,ui-sans-serif,system-ui,sans-serif;overflow:hidden;color:${labelColor}}
        .top{display:flex;justify-content:space-between;align-items:baseline;margin:0 2px 10px}
        .top strong{font-size:15px;letter-spacing:-0.02em}
        .top span{font-size:12px;font-weight:600;opacity:.78}
        .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;height:500px}
        .cell{background:${cellBg};border:1px solid ${cellBorder};border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4px 6px 6px}
        .cell svg{width:176px;height:132px}
        .lbl{font-size:11px;font-weight:600;color:${labelColor};margin-top:2px}
      </style></head><body>
        <div class="top"><strong>${style.name}</strong><span>6 SVG-native styles</span></div>
        <div class="grid">${cards}</div>
      </body></html>`);
      await page.waitForTimeout(40);

      for (let i = 0; i < framesPerStyle; i++) {
        const shot = path.join(tmpDir, `raw-${String(frameIndex).padStart(3, "0")}.png`);
        await page.screenshot({ path: shot });
        frameIndex += 1;
        await page.waitForTimeout(150);
      }
    }
    await page.close();

    for (let i = 0; i < frameIndex; i++) {
      const raw = path.join(tmpDir, `raw-${String(i).padStart(3, "0")}.png`);
      const scaled = path.join(tmpDir, `frame-${String(i).padStart(3, "0")}.png`);
      execFileSync("ffmpeg", ["-y", "-i", raw, "-vf", "scale=960:560:flags=lanczos", scaled], { stdio: "ignore" });
    }

    const palette = path.join(tmpDir, "palette.png");
    const outGif = path.join(ASSETS, "hero-grid.gif");
    execFileSync(
      "ffmpeg",
      ["-y", "-framerate", "10", "-i", path.join(tmpDir, "frame-%03d.png"), "-vf", "palettegen=max_colors=160:stats_mode=diff", palette],
      { stdio: "ignore" }
    );
    execFileSync(
      "ffmpeg",
      ["-y", "-framerate", "10", "-i", path.join(tmpDir, "frame-%03d.png"), "-i", palette, "-lavfi", "paletteuse=dither=bayer:bayer_scale=2", outGif],
      { stdio: "ignore" }
    );
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // -------------------------------------------------------------------------
  // 4. assets/skill-blind.png + docs/skill-blind.png
  // -------------------------------------------------------------------------
  {
    const REF_3 = ["ai-thinking", "empty-inbox", "rocket-launch"];
    const NEW_6 = [
      "onboarding-welcome",
      "cookie-preferences",
      "ai-translation",
      "empty-trash",
      "referral-gift",
      "theme-switcher",
    ];
    const renderTile = (id, isNew) => {
      const spot = getSpot(id);
      const svg = renderSpot(spot, {
        theme: "light",
        accent: "#2563EB",
        variant: "saas-lofi-duotone",
        trigger: "none",
        width: 196,
        height: 147,
        scopeId: "cs-blind-" + id,
      });
      return `<div class="tile ${isNew ? "is-new" : ""}">
        <div class="stage">${svg}</div>
        <div class="meta">
          <span class="name">${spot.name}</span>
          <span class="tag ${isNew ? "tag-new" : "tag-ref"}">${isNew ? "NEW" : "REF"}</span>
        </div>
      </div>`;
    };

    const page = await browser.newPage({ viewport: { width: 1400, height: 660 }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"/><style>
      *{box-sizing:border-box;margin:0;padding:0}
      body{width:1400px;height:660px;background:#F8FAFC;color:#0F172A;font-family:Inter,ui-sans-serif,system-ui,sans-serif;padding:32px 36px;display:flex;flex-direction:column;gap:22px;overflow:hidden}
      .top{display:flex;align-items:baseline;justify-content:space-between;border-bottom:1px solid #E2E8F0;padding-bottom:14px}
      .top h1{font-size:22px;font-weight:800;letter-spacing:-0.02em}
      .top p{font-size:13.5px;color:#64748B}
      .layout{display:grid;grid-template-columns:1fr 2px 2.15fr;gap:26px;flex:1;align-items:stretch}
      .divider{background:repeating-linear-gradient(to bottom,#CBD5E1 0 6px,transparent 6px 12px);border-radius:2px}
      .col{display:flex;flex-direction:column;gap:14px}
      .col-head{display:flex;align-items:center;justify-content:space-between}
      .pill{font-size:12px;font-weight:700;padding:5px 11px;border-radius:999px;letter-spacing:.03em}
      .pill-ref{background:#E2E8F0;color:#334155}
      .pill-new{background:#DBEAFE;color:#1D4ED8;border:1px solid #BFDBFE}
      .sub{font-size:12px;color:#64748B;font-family:ui-monospace,monospace}
      .ref-grid{display:grid;grid-template-columns:1fr;gap:12px;flex:1}
      .new-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;flex:1}
      .tile{background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;display:flex;flex-direction:column}
      .tile.is-new{border-color:#93C5FD}
      .stage{flex:1;display:flex;align-items:center;justify-content:center;padding:4px}
      .ref-grid .stage svg{width:168px;height:126px}
      .meta{display:flex;align-items:center;justify-content:space-between;padding:7px 12px;border-top:1px solid #F1F5F9}
      .name{font-size:12px;font-weight:600;color:#1E293B}
      .tag{font-size:10px;font-weight:700;padding:2px 6px;border-radius:5px;letter-spacing:.04em}
      .tag-ref{background:#F1F5F9;color:#64748B}
      .tag-new{background:#DBEAFE;color:#1D4ED8}
    </style></head><body>
      <div class="top">
        <h1>Skill Blind-Test Proof — Reference vs. 6 Freshly Drawn Spots</h1>
        <p>Drawn from SKILL.md + PROMPT.md · 100% PASS across all 6 styles via scripts/check.mjs</p>
      </div>
      <div class="layout">
        <section class="col">
          <div class="col-head"><span class="pill pill-ref">EXISTING REFERENCE (3)</span><span class="sub">v0.1.0 baseline</span></div>
          <div class="ref-grid">${REF_3.map((id) => renderTile(id, false)).join("")}</div>
        </section>
        <div class="divider"></div>
        <section class="col">
          <div class="col-head"><span class="pill pill-new">✦ DRAWN VIA SKILL.md + PROMPT.md (6 NEW)</span><span class="sub">648/648 QA pass</span></div>
          <div class="new-grid">${NEW_6.map((id) => renderTile(id, true)).join("")}</div>
        </section>
      </div>
    </body></html>`);
    await page.waitForTimeout(80);
    const blindBuf = await page.screenshot();
    fs.writeFileSync(path.join(ASSETS, "skill-blind.png"), blindBuf);
    fs.writeFileSync(path.join(DOCS, "skill-blind.png"), blindBuf);
    await page.close();
  }

  // -------------------------------------------------------------------------
  // 5. 6-Style Big-Tech Showcase (1440 x 1140)
  //    Saved to assets/style-showcase.png, docs/style-showcase.png, docs/assets/style-showcase.png
  // -------------------------------------------------------------------------
  {
    const SHOW_4 = [
      { id: "empty-inbox", accent: "#2563EB" },
      { id: "ai-thinking", accent: "#6366F1" },
      { id: "rocket-launch", accent: "#2563EB" },
      { id: "two-factor-shield", accent: "#10B981" },
    ];

    const rowsHtml = STYLES.map((st, idx) => {
      const isDark = st.surface === "dark";
      const rowBg = isDark ? st.bgDark : st.bgLight;
      const tileBg = isDark
        ? st.id === "monochrome-glass"
          ? "radial-gradient(circle at 50% 46%, #242834 0%, #141720 58%, #0E1016 100%)"
          : "#0F111A"
        : st.bgLight;
      const tileBorder = isDark ? "rgba(255,255,255,0.09)" : "rgba(15,23,42,0.08)";
      const cells = SHOW_4.map(({ id, accent }) => {
        const spot = getSpot(id);
        const svg = renderSpot(spot, {
          accent: st.id === "anthropic-warm" ? "#D97757" : accent,
          theme: isDark ? "dark" : "light",
          variant: st.id,
          trigger: "none",
          width: 210,
          height: 158,
          scopeId: "cs-show-" + st.id + "-" + id,
        });
        return `<div class="tile" style="background:${tileBg};border-color:${tileBorder}">${svg}</div>`;
      }).join("");

      return `<div class="row ${isDark ? "row-dark" : ""}" style="background:${rowBg}">
        <div class="info">
          <div class="info-top">
            <span class="num">0${idx + 1}</span>
            <strong>${st.name}</strong>
          </div>
          <div class="ref">${st.ref}</div>
          <p>${st.description.replace(/\s*\(#[0-9A-Fa-f]{3,8}(?:\s*\/\s*#[0-9A-Fa-f]{3,8})*\)/g, "")}</p>
          <code>variant="${st.id}"</code>
        </div>
        ${cells}
      </div>`;
    }).join("");

    const page = await browser.newPage({ viewport: { width: 1440, height: 1180 }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"/><style>
      *{box-sizing:border-box;margin:0;padding:0}
      body{
        width:1440px;height:1180px;
        background:#F1F5F9;
        color:#0F172A;
        font-family:Inter,ui-sans-serif,system-ui,sans-serif;
        padding:24px 32px;
        display:flex;
        flex-direction:column;
        gap:14px;
        overflow:hidden;
      }
      .header{display:flex;align-items:baseline;justify-content:space-between;padding-bottom:10px;border-bottom:1.5px solid #CBD5E1}
      .header h1{font-size:23px;font-weight:800;letter-spacing:-0.025em}
      .header span{font-size:13.5px;color:#475569;font-weight:600}
      .rows{display:flex;flex-direction:column;gap:11px;flex:1}
      .row{
        display:grid;
        grid-template-columns:270px repeat(4,1fr);
        gap:12px;
        align-items:stretch;
        flex:1;
        padding:10px 14px;
        border-radius:16px;
        border:1px solid #CBD5E1;
      }
      .row-dark{border-color:#262A3B;color:#F4F4F5}
      .info{display:flex;flex-direction:column;justify-content:center;gap:5px;padding:4px 6px}
      .info-top{display:flex;align-items:center;gap:8px}
      .num{font-size:11px;font-weight:800;font-family:ui-monospace,monospace;padding:2px 7px;border-radius:999px;background:rgba(15,23,42,0.08);color:#0F172A}
      .row-dark .num{background:rgba(255,255,255,0.12);color:#E2E8F0}
      .info strong{font-size:17px;font-weight:800;letter-spacing:-0.02em}
      .ref{font-size:11px;font-weight:700;color:#2563EB}
      .row-dark .ref{color:#818CF8}
      .info p{font-size:11.5px;line-height:1.4;color:#475569}
      .row-dark .info p{color:#94A3B8}
      .info code{align-self:flex-start;margin-top:2px;font-size:11px;font-family:ui-monospace,monospace;padding:3px 7px;border-radius:6px;background:rgba(15,23,42,0.07);color:#1E293B}
      .row-dark .info code{background:rgba(255,255,255,0.08);color:#E2E8F0}
      .tile{border:1px solid;border-radius:12px;display:flex;align-items:center;justify-content:center;overflow:hidden}
      .tile svg{width:196px;height:147px}
    </style></head><body>
      <div class="header">
        <h1>6 SVG-Native Big-Tech Styles — Switchable Across All 108 Spots</h1>
        <span>108 spots, switchable across 6 SVG-native styles</span>
      </div>
      <div class="rows">${rowsHtml}</div>
    </body></html>`);
    await page.waitForTimeout(100);
    const showBuf = await page.screenshot();
    fs.writeFileSync(path.join(ASSETS, "style-showcase.png"), showBuf);
    fs.writeFileSync(path.join(DOCS, "style-showcase.png"), showBuf);
    fs.writeFileSync(path.join(DOCS_ASSETS, "style-showcase.png"), showBuf);
    await page.close();
  }

  await browser.close();
  console.log("Generated v0.3.0 assets: hero-dark-light.png, social-preview.png, hero-grid.gif, skill-blind.png, style-showcase.png (assets/ + docs/ + docs/assets/)");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

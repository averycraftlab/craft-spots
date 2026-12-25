#!/usr/bin/env node
/**
 * craft-spots — Generate hero visual assets via headless Chrome + ffmpeg:
 *   1. assets/hero-grid.gif       (12-spot 4x3 animated showcase)
 *   2. assets/hero-dark-light.png (1440x680 split light/dark comparison banner)
 *   3. assets/social-preview.png  (1280x640 GitHub social preview card)
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { getSpot, renderSpot } from "../src/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ASSETS = path.join(ROOT, "assets");
fs.mkdirSync(ASSETS, { recursive: true });

function findChrome() {
  for (const p of [process.env.CHROME_PATH, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean)) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

const HERO_12 = [
  { id: "ai-thinking", accent: "#6366F1" },
  { id: "empty-inbox", accent: "#06B6D4" },
  { id: "rocket-launch", accent: "#F43F5E" },
  { id: "agent-workflow", accent: "#8B5CF6" },
  { id: "no-results", accent: "#F59E0B" },
  { id: "two-factor-shield", accent: "#10B981" },
  { id: "drag-drop-upload", accent: "#6366F1" },
  { id: "invite-team", accent: "#06B6D4" },
  { id: "revenue-chart", accent: "#10B981" },
  { id: "terminal-cli", accent: "#8B5CF6" },
  { id: "error-404", accent: "#F43F5E" },
  { id: "sdk-package", accent: "#F59E0B" },
];

const SPLIT_6 = [
  { id: "ai-thinking", accent: "#6366F1" },
  { id: "empty-inbox", accent: "#06B6D4" },
  { id: "rocket-launch", accent: "#F43F5E" },
  { id: "two-factor-shield", accent: "#10B981" },
  { id: "revenue-chart", accent: "#F59E0B" },
  { id: "agent-workflow", accent: "#8B5CF6" },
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
    const renderCards = (theme) =>
      SPLIT_6.map(({ id, accent }) => {
        const spot = getSpot(id);
        const svg = renderSpot(spot, { theme, accent, trigger: "none", width: 200, height: 150 });
        return `<div class="card"><div class="stage">${svg}</div><div class="cap">${spot.name}</div></div>`;
      }).join("");

    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"/><style>
      *{box-sizing:border-box;margin:0;padding:0}
      body{width:1440px;height:680px;display:grid;grid-template-columns:1fr 1fr;font-family:Inter,ui-sans-serif,system-ui,sans-serif;overflow:hidden}
      .pane{padding:34px 36px;display:flex;flex-direction:column;gap:20px}
      .light{background:#FAFAFA;color:#18181B;border-right:1px solid #E4E4E7}
      .dark{background:#09090B;color:#F4F4F5}
      .head{display:flex;align-items:center;justify-content:space-between}
      .pill{font-size:13px;font-weight:700;padding:6px 12px;border-radius:999px;letter-spacing:.02em}
      .light .pill{background:#E4E4E7;color:#18181B}
      .dark .pill{background:#27272A;color:#F4F4F5}
      .sub{font-size:13px;opacity:.65;font-family:ui-monospace,monospace}
      .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;flex:1}
      .card{border-radius:14px;overflow:hidden;display:flex;flex-direction:column;border:1px solid}
      .light .card{background:#FFFFFF;border-color:#E4E4E7}
      .dark .card{background:#141417;border-color:#27272A}
      .stage{flex:1;display:flex;align-items:center;justify-content:center;padding:8px}
      .cap{font-size:12px;font-weight:600;text-align:center;padding:8px 6px;border-top:1px solid}
      .light .cap{border-color:#F4F4F5;color:#52525B}
      .dark .cap{border-color:#27272A;color:#A1A1AA}
    </style></head><body>
      <section class="pane light">
        <div class="head"><span class="pill">☀ LIGHT THEME</span><span class="sub">theme="light" · single-accent derived</span></div>
        <div class="grid">${renderCards("light")}</div>
      </section>
      <section class="pane dark">
        <div class="head"><span class="pill">☾ DARK THEME</span><span class="sub">theme="dark" · auto dark-mode tokens</span></div>
        <div class="grid">${renderCards("dark")}</div>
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
    const cards = SPLIT_6.map(({ id, accent }) => {
      const spot = getSpot(id);
      const svg = renderSpot(spot, { theme: "dark", accent, trigger: "none", width: 192, height: 144 });
      return `<div class="tile">${svg}</div>`;
    }).join("");

    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"/><style>
      *{box-sizing:border-box;margin:0;padding:0}
      body{
        width:1280px;height:640px;
        background:radial-gradient(circle at 80% 20%, rgba(99,102,241,0.22), transparent 45%),
                   radial-gradient(circle at 18% 85%, rgba(16,185,129,0.14), transparent 42%),
                   #09090B;
        color:#F4F4F5;
        font-family:Inter,ui-sans-serif,system-ui,sans-serif;
        display:grid;
        grid-template-columns:1.05fr 1fr;
        align-items:center;
        padding:52px 56px;
        gap:44px;
        overflow:hidden;
      }
      .left{display:flex;flex-direction:column;gap:20px}
      .badge{display:inline-flex;align-self:flex-start;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;background:rgba(99,102,241,0.18);border:1px solid rgba(99,102,241,0.4);color:#A5B4FC;font-size:14px;font-weight:700}
      h1{font-size:66px;line-height:1.02;letter-spacing:-0.04em;font-weight:900}
      .desc{font-size:22px;line-height:1.42;color:#A1A1AA;max-width:520px}
      .pills{display:flex;gap:10px;flex-wrap:wrap;margin-top:4px}
      .pills span{padding:7px 13px;border-radius:9px;background:#18181B;border:1px solid #27272A;font-size:13px;font-weight:600;color:#E4E4E7}
      .footer{font-size:14px;color:#71717A;font-family:ui-monospace,monospace;margin-top:8px}
      .right{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
      .tile{background:#141417;border:1px solid #27272A;border-radius:16px;padding:12px;display:flex;align-items:center;justify-content:center;box-shadow:0 12px 30px rgba(0,0,0,0.4)}
    </style></head><body>
      <div class="left">
        <span class="badge">✦ 4 STYLES · 108×4 = 432 ANIMATED SPOTS</span>
        <h1>craft-spots</h1>
        <p class="desc">One illustration, 4 switchable studio styles (Layered, Duotone, Glass, Editorial) — plus a visual self-check Agent Skill.</p>
        <div class="pills">
          <span>React · Vue · Svelte</span>
          <span>Web Component</span>
          <span>4 Switchable Styles</span>
          <span>MIT Open Source</span>
        </div>
        <div class="footer">github.com/averycraftlab/craft-spots</div>
      </div>
      <div class="right">${cards}</div>
    </body></html>`);
    await page.waitForTimeout(80);
    await page.screenshot({ path: path.join(ASSETS, "social-preview.png") });
    await page.close();
  }

  // -------------------------------------------------------------------------
  // 3. assets/hero-grid.gif (960 x 620, 4x3 live animated grid, 30 frames @ 12fps)
  // -------------------------------------------------------------------------
  {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "craft-spots-gif-"));
    const page = await browser.newPage({ viewport: { width: 960, height: 620 }, deviceScaleFactor: 1 });
    const cards = HERO_12.map(({ id, accent }) => {
      const spot = getSpot(id);
      const svg = renderSpot(spot, { theme: "light", accent, trigger: "always", width: 204, height: 153 });
      return `<div class="card"><div class="stage">${svg}</div><div class="lbl">${spot.name}</div></div>`;
    }).join("");

    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"/><style>
      *{box-sizing:border-box;margin:0;padding:0}
      body{width:960px;height:620px;background:#FAFAFA;padding:18px;font-family:Inter,ui-sans-serif,system-ui,sans-serif;overflow:hidden}
      .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;height:100%}
      .card{background:#FFFFFF;border:1px solid #E4E4E7;border-radius:14px;overflow:hidden;display:flex;flex-direction:column}
      .stage{flex:1;display:flex;align-items:center;justify-content:center;padding:4px}
      .lbl{font-size:11.5px;font-weight:600;color:#52525B;text-align:center;padding:6px;border-top:1px solid #F4F4F5}
    </style></head><body><div class="grid">${cards}</div></body></html>`);

    const frames = 28;
    for (let i = 0; i < frames; i++) {
      await page.screenshot({ path: path.join(tmpDir, `frame-${String(i).padStart(3, "0")}.png`) });
      await page.waitForTimeout(85);
    }
    await page.close();

    const palette = path.join(tmpDir, "palette.png");
    const outGif = path.join(ASSETS, "hero-grid.gif");
    execFileSync("ffmpeg", [
      "-y", "-framerate", "12", "-i", path.join(tmpDir, "frame-%03d.png"),
      "-vf", "palettegen=max_colors=128:stats_mode=diff",
      palette,
    ], { stdio: "ignore" });
    execFileSync("ffmpeg", [
      "-y", "-framerate", "12", "-i", path.join(tmpDir, "frame-%03d.png"), "-i", palette,
      "-lavfi", "paletteuse=dither=bayer:bayer_scale=3",
      outGif,
    ], { stdio: "ignore" });

    fs.rmSync(tmpDir, { recursive: true, force: true });
  }


  // -------------------------------------------------------------------------
  // 4. assets/skill-blind.png (1400 x 660 — Reference vs 6 Skill-Drawn Spots)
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
        accent: "#6366F1",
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
      body{
        width:1400px;height:660px;
        background:#FAFAFA;
        color:#18181B;
        font-family:Inter,ui-sans-serif,system-ui,sans-serif;
        padding:32px 36px;
        display:flex;
        flex-direction:column;
        gap:22px;
        overflow:hidden;
      }
      .top{display:flex;align-items:baseline;justify-content:space-between;border-bottom:1px solid #E4E4E7;padding-bottom:14px}
      .top h1{font-size:22px;font-weight:800;letter-spacing:-0.02em}
      .top p{font-size:13.5px;color:#71717A}
      .layout{display:grid;grid-template-columns:1fr 2px 2.15fr;gap:26px;flex:1;align-items:stretch}
      .divider{background:repeating-linear-gradient(to bottom,#D4D4D8 0 6px,transparent 6px 12px);border-radius:2px}
      .col{display:flex;flex-direction:column;gap:14px}
      .col-head{display:flex;align-items:center;justify-content:space-between}
      .pill{font-size:12px;font-weight:700;padding:5px 11px;border-radius:999px;letter-spacing:.03em}
      .pill-ref{background:#E4E4E7;color:#27272A}
      .pill-new{background:rgba(99,102,241,0.14);color:#4F46E5;border:1px solid rgba(99,102,241,0.32)}
      .sub{font-size:12px;color:#71717A;font-family:ui-monospace,monospace}
      .ref-grid{display:grid;grid-template-columns:1fr;gap:12px;flex:1}
      .new-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;flex:1}
      .tile{background:#FFFFFF;border:1px solid #E4E4E7;border-radius:14px;overflow:hidden;display:flex;flex-direction:column}
      .tile.is-new{border-color:rgba(99,102,241,0.35)}
      .stage{flex:1;display:flex;align-items:center;justify-content:center;padding:4px}
      .ref-grid .stage svg{width:168px;height:126px}
      .meta{display:flex;align-items:center;justify-content:space-between;padding:7px 12px;border-top:1px solid #F4F4F5}
      .name{font-size:12px;font-weight:600;color:#27272A}
      .tag{font-size:10px;font-weight:700;padding:2px 6px;border-radius:5px;letter-spacing:.04em}
      .tag-ref{background:#F4F4F5;color:#71717A}
      .tag-new{background:rgba(99,102,241,0.14);color:#4F46E5}
    </style></head><body>
      <div class="top">
        <h1>Skill Blind-Test Proof — Reference vs. 6 Freshly Drawn Spots</h1>
        <p>Drawn from SKILL.md + PROMPT.md · 9/9 PASS via scripts/check.mjs</p>
      </div>
      <div class="layout">
        <section class="col">
          <div class="col-head"><span class="pill pill-ref">EXISTING REFERENCE (3)</span><span class="sub">v0.1.0 baseline</span></div>
          <div class="ref-grid">${REF_3.map((id) => renderTile(id, false)).join("")}</div>
        </section>
        <div class="divider"></div>
        <section class="col">
          <div class="col-head"><span class="pill pill-new">✦ DRAWN VIA SKILL.md + PROMPT.md (6 NEW)</span><span class="sub">v0.1.1 blind pass · 100% QA pass</span></div>
          <div class="new-grid">${NEW_6.map((id) => renderTile(id, true)).join("")}</div>
        </section>
      </div>
    </body></html>`);
    await page.waitForTimeout(80);
    await page.screenshot({ path: path.join(ASSETS, "skill-blind.png") });
    await page.close();
  }


  // -------------------------------------------------------------------------
  // 5. assets/style-showcase.png (1440 x 860 — 4 Iconic Spots x 4 Studio Styles)
  // -------------------------------------------------------------------------
  {
    const SHOW_4 = [
      { id: "ai-thinking", accent: "#6366F1" },
      { id: "empty-inbox", accent: "#06B6D4" },
      { id: "rocket-launch", accent: "#F43F5E" },
      { id: "two-factor-shield", accent: "#10B981" },
    ];
    const STYLE_ROWS = [
      { id: "layered",   title: "Layered",   badge: "DEFAULT", desc: "Tactile gradients, ambient aura & soft elevation", theme: "light", darkRow: false },
      { id: "duotone",   title: "Duotone",   badge: "EDITORIAL", desc: "Bold 3-tone color blocking & accent-harmonized edges", theme: "light", darkRow: false },
      { id: "glass",     title: "Glass",     badge: "AI DARK", desc: "Frosted translucent surfaces & luminous neon bloom", theme: "dark", darkRow: true },
      { id: "editorial", title: "Editorial", badge: "MINIMAL", desc: "Architectural dot-grid & crisp minimalist ink", theme: "light", darkRow: false },
    ];

    const rowsHtml = STYLE_ROWS.map((r) => {
      const cells = SHOW_4.map(({ id, accent }) => {
        const spot = getSpot(id);
        const svg = renderSpot(spot, {
          accent,
          theme: r.theme,
          variant: r.id,
          trigger: "none",
          width: 210,
          height: 158,
          scopeId: "cs-show-" + r.id + "-" + id,
        });
        return `<div class="tile">${svg}</div>`;
      }).join("");
      return `<div class="row ${r.darkRow ? "row-dark" : ""}">
        <div class="info">
          <div class="info-top"><strong>${r.title}</strong><span class="tag">${r.badge}</span></div>
          <p>${r.desc}</p>
          <code>variant="${r.id}"</code>
        </div>
        ${cells}
      </div>`;
    }).join("");

    const page = await browser.newPage({ viewport: { width: 1440, height: 860 }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"/><style>
      *{box-sizing:border-box;margin:0;padding:0}
      body{
        width:1440px;height:860px;
        background:#F8FAFC;
        color:#0F172A;
        font-family:Inter,ui-sans-serif,system-ui,sans-serif;
        padding:28px 34px;
        display:flex;
        flex-direction:column;
        gap:16px;
        overflow:hidden;
      }
      .header{display:flex;align-items:baseline;justify-content:space-between;padding-bottom:10px;border-bottom:1px solid #E2E8F0}
      .header h1{font-size:23px;font-weight:800;letter-spacing:-0.025em}
      .header span{font-size:13.5px;color:#64748B;font-weight:500}
      .rows{display:flex;flex-direction:column;gap:12px;flex:1}
      .row{
        display:grid;
        grid-template-columns:250px repeat(4,1fr);
        gap:14px;
        align-items:stretch;
        flex:1;
        padding:10px 14px;
        border-radius:18px;
        background:#FFFFFF;
        border:1px solid #E2E8F0;
      }
      .row-dark{
        background:radial-gradient(circle at 60% 50%, rgba(99,102,241,0.14), transparent 65%), #09090B;
        border-color:#27272A;
        color:#F4F4F5;
      }
      .info{display:flex;flex-direction:column;justify-content:center;gap:6px;padding:6px 8px}
      .info-top{display:flex;align-items:center;gap:8px}
      .info strong{font-size:19px;font-weight:800;letter-spacing:-0.02em}
      .tag{font-size:10px;font-weight:700;padding:3px 7px;border-radius:999px;background:rgba(99,102,241,0.14);color:#4F46E5;letter-spacing:.04em}
      .row-dark .tag{background:rgba(129,140,248,0.22);color:#A5B4FC}
      .info p{font-size:12.5px;line-height:1.4;color:#64748B}
      .row-dark .info p{color:#A1A1AA}
      .info code{align-self:flex-start;margin-top:2px;font-size:11.5px;font-family:ui-monospace,monospace;padding:3px 7px;border-radius:6px;background:#F1F5F9;color:#334155}
      .row-dark .info code{background:#18181B;color:#E4E4E7;border:1px solid #27272A}
      .tile{display:flex;align-items:center;justify-content:center;border-radius:14px;background:#FAFAFA;border:1px solid #F1F5F9}
      .row-dark .tile{background:#121216;border-color:#27272A}
    </style></head><body>
      <div class="header">
        <h1>One Illustration, 4 Switchable Studio Styles — craft-spots v0.2.0</h1>
        <span>108 Open-Source Spots × 4 Styles = 432 Ready-to-Use Animated Illustrations · Single-Accent Light &amp; Dark</span>
      </div>
      <div class="rows">${rowsHtml}</div>
    </body></html>`);
    await page.waitForTimeout(80);
    await page.screenshot({ path: path.join(ASSETS, "style-showcase.png") });
    await page.close();
  }

  await browser.close();

  for (const f of ["hero-grid.gif", "hero-dark-light.png", "social-preview.png", "skill-blind.png", "style-showcase.png"]) {
    const stat = fs.statSync(path.join(ASSETS, f));
    console.log(`Generated assets/${f} (${(stat.size / 1024).toFixed(1)} KB)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

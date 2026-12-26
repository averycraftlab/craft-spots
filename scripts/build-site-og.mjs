#!/usr/bin/env node
/**
 * Generate the 1200x630 Open Graph card used by the gallery, playground, and example pages.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { getSpot, renderSpot, getEmptyCopy } from "../src/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "docs", "og.png");

function findChrome() {
  for (const p of [
    process.env.CHROME_PATH,
    "/usr/local/bin/chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean)) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

const tiles = [
  { id: "empty-inbox", variant: "saas-lofi-duotone", theme: "light", accent: "#2563EB", bg: "#FFFFFF", border: "#E2E8F0" },
  { id: "error-404", variant: "notion-ink", theme: "light", accent: "#18181B", bg: "#FDFCFA", border: "#E5E3DD" },
  { id: "ai-thinking", variant: "linear-micro-ui", theme: "dark", accent: "#6366F1", bg: "#0A0B10", border: "#232738" },
  { id: "rate-limited", variant: "anthropic-warm", theme: "light", accent: "#D97757", bg: "#FAF8F5", border: "#E8E1D3" },
  { id: "rocket-launch", variant: "isometric-vector", theme: "light", accent: "#2563EB", bg: "#F8FAFC", border: "#E2E8F0" },
  { id: "two-factor-shield", variant: "monochrome-glass", theme: "dark", accent: "#FFFFFF", bg: "#0E1016", border: "#262A36" },
];

const copy = getEmptyCopy("empty-inbox");
const hero = renderSpot(getSpot("empty-inbox"), {
  accent: "#2563EB",
  theme: "light",
  variant: "saas-lofi-duotone",
  trigger: "none",
  width: 188,
  height: 141,
  scopeId: "og-hero",
});

const cards = tiles.map((item) => {
  const svg = renderSpot(getSpot(item.id), {
    theme: item.theme,
    accent: item.accent,
    variant: item.variant,
    trigger: "none",
    width: 148,
    height: 111,
    scopeId: "og-" + item.id + "-" + item.variant,
  });
  return `<div class="tile" style="background:${item.bg};border-color:${item.border}">${svg}</div>`;
}).join("");

const html = `<!doctype html><html><head><meta charset="utf-8"/><style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{
    width:1200px;height:630px;overflow:hidden;
    background:#f8fafc;color:#0f172a;
    font-family:Inter,ui-sans-serif,system-ui,sans-serif;
    display:grid;grid-template-columns:1.05fr 0.95fr;gap:28px;
    padding:40px 44px;
  }
  .badge{display:inline-block;padding:6px 12px;border-radius:999px;background:#eff6ff;border:1px solid #bfdbfe;color:#1d4ed8;font-size:13px;font-weight:700;margin-bottom:16px}
  h1{font-size:46px;letter-spacing:-0.04em;line-height:1.05;margin-bottom:12px}
  p.lead{font-size:18px;line-height:1.45;color:#475569;max-width:500px;margin-bottom:22px}
  .frame{background:#fff;border:1px solid #e2e8f0;border-radius:20px;overflow:hidden;box-shadow:0 10px 30px rgba(15,23,42,.06)}
  .bar{display:flex;gap:6px;align-items:center;padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:12px}
  .dot{width:8px;height:8px;border-radius:50%;background:#e2e8f0}
  .empty{padding:10px 16px 16px;text-align:center}
  .empty h2{font-size:20px;margin:4px 0 6px}
  .empty p{font-size:13px;color:#64748b;margin:0 auto 12px;max-width:300px;line-height:1.45}
  .cta{display:inline-block;background:#2563eb;color:#fff;border-radius:8px;padding:7px 12px;font-size:13px;font-weight:700}
  .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;align-content:center}
  .tile{border:1px solid;border-radius:16px;min-height:148px;display:flex;align-items:center;justify-content:center}
</style></head><body>
  <div>
    <div class="badge">108 spots × 6 SVG-native styles</div>
    <h1>Animated empty-state illustrations</h1>
    <p class="lead">Drop a spot into a product empty state, recolor it, and copy a page that runs.</p>
    <div class="frame">
      <div class="bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span> Inbox</div>
      <div class="empty">
        ${hero}
        <h2>${copy.title}</h2>
        <p>${copy.body}</p>
        <span class="cta">${copy.cta}</span>
      </div>
    </div>
  </div>
  <div class="grid">${cards}</div>
</body></html>`;

const SOCIAL = path.join(ROOT, "assets", "social-preview.png");
const browser = await chromium.launch({ executablePath: findChrome(), headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "load" });
await page.screenshot({ path: OUT, type: "png" });
await page.close();

const social = await browser.newPage({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
await social.setContent(html.replace("width:1200px;height:630px", "width:1280px;height:640px"), { waitUntil: "load" });
await social.screenshot({ path: SOCIAL, type: "png" });
await social.close();
await browser.close();
console.log(`Wrote ${OUT}`);
console.log(`Wrote ${SOCIAL}`);

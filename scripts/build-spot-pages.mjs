#!/usr/bin/env node
/**
 * Generate one GitHub Pages HTML file per spot, plus OG images and a sitemap.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { spots, CATEGORIES, renderSpot, getStyleMeta, getEmptyCopy, DEFAULT_VARIANT } from "../src/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DOCS = path.join(ROOT, "docs");
const SPOTS_DIR = path.join(DOCS, "spots");
const OG_DIR = path.join(SPOTS_DIR, "og");
const SITE = "https://averycraftlab.github.io/craft-spots";

function findChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function categoryName(id) {
  return CATEGORIES.find((c) => c.id === id)?.name || id;
}

function pageHtml(spot) {
  const copy = getEmptyCopy(spot) || { title: spot.name, body: "" };
  const title = `${copy.title} — craft-spots`;
  const desc = copy.body;
  const url = `${SITE}/spots/${spot.id}.html`;
  const image = `${SITE}/spots/og/${spot.id}.png`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(desc)}" />
  <link rel="canonical" href="${url}" />
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E%3Crect width=%2732%27 height=%2732%27 rx=%278%27 fill=%27%232563EB%27/%3E%3Cpath d=%27M16 7l2.2 6.8L25 16l-6.8 2.2L16 25l-2.2-6.8L7 16l6.8-2.2Z%27 fill=%27%23FFF%27/%3E%3C/svg%3E" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(desc)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${image}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(desc)}" />
  <meta name="twitter:image" content="${image}" />
  <link rel="stylesheet" href="../spot-page.css" />
</head>
<body data-spot="${spot.id}">
  <div class="wrap">
    <header>
      <a class="brand" href="../index.html">craft-spots</a>
      <nav class="nav">
        <a class="btn" href="../index.html">All 108 spots</a>
        <a class="btn" href="../example.html">Empty-state example</a>
        <button class="btn" id="langBtn" type="button">中文</button>
        <a class="btn btn-primary" href="https://github.com/averycraftlab/craft-spots">GitHub</a>
      </nav>
    </header>
    <section class="hero">
      <div class="stage" id="stage">
        <div class="stage-empty">
          <div id="stageSpot"></div>
          <h2 id="stageEmptyTitle">${escapeHtml((spot.emptyCopy && spot.emptyCopy.title) || spot.name)}</h2>
          <p id="stageEmptyBody">${escapeHtml((spot.emptyCopy && spot.emptyCopy.body) || "")}</p>
          <button class="btn btn-primary" id="stageEmptyCta" type="button">${escapeHtml((spot.emptyCopy && spot.emptyCopy.cta) || "Continue")}</button>
        </div>
      </div>
      <div>
        <p class="kicker" id="spotId">${escapeHtml(spot.id)} · ${DEFAULT_VARIANT}</p>
        <h1 id="spotTitle">${escapeHtml(spot.name)}</h1>
        <p class="lead" id="spotEmptyTitle">${escapeHtml((spot.emptyCopy && spot.emptyCopy.title) || spot.name)}</p>
        <p class="empty-body" id="spotEmptyBody">${escapeHtml((spot.emptyCopy && spot.emptyCopy.body) || "")}</p>
        <p class="catalog" id="spotLead">${escapeHtml(spot.description)}</p>
        <p class="note" id="spotMotion">${escapeHtml(spot.motionSummary || "")}</p>
        <p class="note">${escapeHtml(categoryName(spot.category))}</p>
        <div class="row" id="styles"></div>
        <div class="row" id="swatches"></div>
        <div class="row" id="motionBar">
          <button type="button" class="chip active" data-motion="hover">Hover</button>
          <button type="button" class="chip" data-motion="always">Always on</button>
          <button type="button" class="chip" data-motion="none">Static</button>
          <button type="button" class="btn" id="themeBtn">Dark surface</button>
        </div>
        <div class="actions">
          <button class="btn btn-primary" id="copySvgBtn" type="button">Copy SVG</button>
          <button class="btn" id="downloadSvgBtn" type="button">Download SVG</button>
          <button class="btn" id="downloadPngBtn" type="button">Download PNG</button>
          <button class="btn" id="downloadGifBtn" type="button">Download GIF</button>
          <button class="btn" id="copyLinkBtn" type="button">Copy page link</button>
        </div>
        <div class="tabs">
          <button class="tab active" data-tab="react" type="button">React</button>
          <button class="tab" data-tab="vue" type="button">Vue</button>
          <button class="tab" data-tab="svelte" type="button">Svelte</button>
          <button class="tab" data-tab="wc" type="button">Web Component</button>
          <button class="tab" data-tab="svg" type="button">Raw SVG</button>
        </div>
        <pre id="snippet"></pre>
        <div class="actions">
          <button class="btn btn-primary" id="copySnippetBtn" type="button">Copy snippet</button>
        </div>
        <p class="note">Packages are not on npm yet. Install with <code>npm install github:averycraftlab/craft-spots</code>, or paste the web component snippet.</p>
      </div>
    </section>
    <section class="related">
      <h2>More in this category</h2>
      <div class="related-grid" id="related"></div>
    </section>
  </div>
  <script src="../spots-bundle.js"></script>
  <script src="../gif-export.js"></script>
  <script src="../spot-page.js"></script>
</body>
</html>
`;
}

function indexHtml() {
  const items = spots.map((spot) => `      <li><a href="./${spot.id}.html">${escapeHtml(spot.name)}</a> <code>${spot.id}</code></li>`).join("\n");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>All craft-spots illustrations</title>
  <meta name="description" content="Index of 108 craft-spots illustration pages." />
  <link rel="canonical" href="${SITE}/spots/" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="All craft-spots illustrations" />
  <meta property="og:description" content="Index of 108 craft-spots illustration pages." />
  <meta property="og:url" content="${SITE}/spots/" />
  <meta property="og:image" content="${SITE}/og.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${SITE}/og.png" />
</head>
<body>
  <main style="max-width:720px;margin:40px auto;font-family:Inter,system-ui,sans-serif">
    <p><a href="../index.html">Back to gallery</a></p>
    <h1>108 illustration pages</h1>
    <ol>
${items}
    </ol>
  </main>
</body>
</html>
`;
}

function sitemapXml() {
  const urls = [
    `${SITE}/`,
    `${SITE}/example.html`,
    `${SITE}/playground.html`,
    `${SITE}/spots/`,
    ...spots.map((spot) => `${SITE}/spots/${spot.id}.html`),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n")}
</urlset>
`;
}

async function writeOgImages() {
  const executablePath = findChromeExecutable();
  const browser = await chromium.launch({ executablePath, headless: true });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const spot of spots) {
    const meta = getStyleMeta(DEFAULT_VARIANT);
    const copy = getEmptyCopy(spot) || { title: spot.name, body: "", cta: "Continue" };
    const svg = renderSpot(spot, {
      accent: "#2563EB",
      theme: "light",
      variant: DEFAULT_VARIANT,
      trigger: "none",
      width: 280,
      height: 210,
      scopeId: "og-" + spot.id,
    });
    await page.setContent(`<!doctype html><html><body style="margin:0;width:1200px;height:630px;background:#f8fafc;font-family:Inter,system-ui,sans-serif;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:36px 48px">
      <div style="width:100%;max-width:760px;border-radius:28px;background:${meta.bgLight};border:1px solid #e4e4e7;padding:28px 36px 32px;text-align:center;box-shadow:0 10px 30px rgba(15,23,42,.06)">
        <div style="color:#2563eb;font-weight:700;font-size:16px;margin-bottom:8px">craft-spots</div>
        <div style="display:flex;justify-content:center">${svg}</div>
        <div style="margin-top:8px;font-size:40px;font-weight:800;letter-spacing:-0.04em;line-height:1.1;color:#18181b">${escapeHtml(copy.title)}</div>
        <div style="margin:12px auto 0;color:#52525b;font-size:22px;line-height:1.4;max-width:560px">${escapeHtml(copy.body)}</div>
        <div style="display:inline-block;margin-top:18px;background:#2563eb;color:#fff;border-radius:10px;padding:10px 16px;font-size:18px;font-weight:700">${escapeHtml(copy.cta)}</div>
      </div>
    </body></html>`);
    await page.screenshot({ path: path.join(OG_DIR, `${spot.id}.png`) });
  }
  await browser.close();
}

fs.mkdirSync(OG_DIR, { recursive: true });
for (const spot of spots) {
  fs.writeFileSync(path.join(SPOTS_DIR, `${spot.id}.html`), pageHtml(spot));
}
fs.writeFileSync(path.join(SPOTS_DIR, "index.html"), indexHtml());
fs.writeFileSync(path.join(DOCS, "sitemap.xml"), sitemapXml());
if (!process.argv.includes("--html-only")) {
  await writeOgImages();
  console.log(`Wrote ${spots.length} spot pages, OG images, and sitemap.xml`);
} else {
  console.log(`Wrote ${spots.length} spot pages and sitemap.xml`);
}

#!/usr/bin/env node
/**
 * Render a looping animated GIF for one spot with headless Chrome and the
 * browser GIF encoder in docs/gif-export.js.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getSpot, renderSpot, getStyleMeta, getEmptyCopy, normalizeVariant, DEFAULT_VARIANT } from "../src/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function findChromeExecutable() {
  if (process.env.CHROME_PATH) {
    return fs.existsSync(process.env.CHROME_PATH) ? process.env.CHROME_PATH : undefined;
  }
  const candidates = [
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ];
  return candidates.find((p) => fs.existsSync(p));
}

function themeFor(variant, requested) {
  const meta = getStyleMeta(variant);
  if (meta.surface === "dark") return "dark";
  return requested === "dark" ? "dark" : "light";
}

export async function exportSpotGif(options) {
  const id = options.id;
  const spot = getSpot(id);
  if (!spot) {
    throw new Error(`Unknown spot "${id}". Try: craft-spots search ${id}`);
  }

  let chromium;
  try {
    ({ chromium } = await import("playwright-core"));
  } catch {
    throw new Error("GIF export needs playwright-core and a Chrome/Chromium browser. Install project dependencies, or set CHROME_PATH.");
  }

  const chrome = findChromeExecutable();
  if (!chrome) {
    throw new Error("GIF export needs Chrome or Chromium. Install a browser, or set CHROME_PATH to the executable.");
  }

  const encoderPath = path.join(ROOT, "docs/gif-export.js");
  if (!fs.existsSync(encoderPath)) {
    throw new Error("GIF export needs docs/gif-export.js.");
  }

  const variant = normalizeVariant(options.variant || DEFAULT_VARIANT);
  const theme = themeFor(variant, options.theme || "light");
  const accent = options.accent || "#2563EB";
  const meta = getStyleMeta(variant);
  const background = theme === "dark" ? meta.bgDark : meta.bgLight;
  const emptyState = Boolean(options.emptyState);
  const svg = renderSpot(spot, {
    accent,
    theme,
    variant,
    trigger: "always",
    width: emptyState ? 280 : 480,
    height: emptyState ? 210 : 360,
    scopeId: "cli-gif-" + spot.id + "-" + variant,
  });

  const copy = getEmptyCopy(spot) || {};
  const browser = await chromium.launch({
    headless: true,
    executablePath: chrome,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });

  try {
    const page = await browser.newPage();
    await page.setContent("<!doctype html><html><body></body></html>");
    await page.addScriptTag({ path: encoderPath });
    const bytes = await page.evaluate(async (payload) => {
      if (!window.CraftSpotsGif) throw new Error("GIF encoder did not load");
      const gif = payload.emptyState
        ? await window.CraftSpotsGif.renderEmptyStateGif(payload)
        : await window.CraftSpotsGif.renderSpotGif(payload.svgMarkup, payload.background);
      return Array.from(gif);
    }, {
      emptyState,
      svgMarkup: svg,
      background,
      theme,
      heading: copy.title || spot.name,
      body: copy.body || "",
      cta: copy.cta || "Continue",
      accent,
    });
    if (!bytes || bytes.length < 16) {
      throw new Error("GIF encoder returned an empty file");
    }
    return Buffer.from(bytes);
  } finally {
    await browser.close();
  }
}

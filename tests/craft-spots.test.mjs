import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  spots,
  CATEGORIES,
  PALETTES,
  STYLES,
  DEFAULT_VARIANT,
  getStyleMeta,
  normalizeVariant,
  getSpot,
  renderSpot,
  renderSpotById,
  searchSpots,
  deriveTokens,
} from "../src/index.js";
import { checkDistinctness } from "../scripts/measure.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const EXPECTED_VARIANTS = [
  "saas-lofi-duotone",
  "notion-ink",
  "linear-micro-ui",
  "isometric-vector",
  "anthropic-warm",
  "monochrome-glass",
];

test("library exposes 108 spots across 10 categories", () => {
  assert.equal(CATEGORIES.length, 10);
  assert.equal(spots.length, 108);
  const ids = new Set(spots.map((s) => s.id));
  assert.equal(ids.size, spots.length, "All spot IDs must be unique");
});

test("all 108 spots have unique SVG geometry hashes", () => {
  const res = checkDistinctness(spots, renderSpot);
  assert.equal(res.duplicates.length, 0, `Duplicates found: ${JSON.stringify(res.duplicates)}`);
  assert.equal(res.uniqueCount, spots.length);
});

test("every spot renders valid self-contained SVG in light, dark, and auto themes", () => {
  for (const spot of spots) {
    for (const theme of ["light", "dark", "auto"]) {
      const svg = renderSpot(spot, { accent: "#2563EB", theme, trigger: "hover" });
      assert.ok(svg.startsWith("<svg "), `${spot.id} must start with <svg`);
      assert.ok(svg.endsWith("</svg>"), `${spot.id} must end with </svg>`);
      assert.ok(svg.includes('viewBox="0 0 240 180"'), `${spot.id} must use 240x180 viewBox`);
      assert.ok(svg.includes("<title>"), `${spot.id} must have accessible <title>`);
      assert.ok(svg.includes("prefers-reduced-motion"), `${spot.id} must respect reduced motion`);
    }
  }
});

test("deriveTokens adapts dark-mode accent luminance and exposes surface metadata", () => {
  const darkSlate = deriveTokens("#1E293B", "saas-lofi-duotone");
  assert.notEqual(darkSlate.light["--cs-accent"], darkSlate.dark["--cs-accent"]);
  assert.equal(STYLES.length, 6);
  assert.deepEqual(
    STYLES.map((s) => s.id),
    EXPECTED_VARIANTS
  );
  assert.equal(getStyleMeta("linear-micro-ui").surface, "dark");
  assert.equal(getStyleMeta("monochrome-glass").surface, "dark");
  assert.equal(getStyleMeta("notion-ink").surface, "light");
  assert.equal(normalizeVariant("unknown-variant"), DEFAULT_VARIANT);
});

test("searchSpots filters by English, Chinese, and category", () => {
  assert.ok(searchSpots("inbox").some((s) => s.id === "empty-inbox"));
  assert.ok(searchSpots("收件箱").some((s) => s.id === "empty-inbox"));
  assert.ok(searchSpots("", "ai").every((s) => s.category === "ai"));
  assert.equal(getSpot("non-existent-id"), null);
  assert.throws(() => renderSpotById("non-existent-id"));
});

test("built packages and static exports exist and match library count", () => {
  const manifestPath = path.join(ROOT, "packages/static/manifest.json");
  assert.ok(fs.existsSync(manifestPath), "packages/static/manifest.json must exist");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  assert.equal(manifest.count, spots.length);
  assert.equal(manifest.variant, DEFAULT_VARIANT);
  assert.ok(fs.existsSync(path.join(ROOT, "packages/static/light/ai-thinking.svg")));
  assert.ok(fs.existsSync(path.join(ROOT, "packages/static/dark/ai-thinking.svg")));
  assert.ok(fs.existsSync(path.join(ROOT, "docs/spots-bundle.js")));
});

test("v0.1.1 skill blind-pass spots are present and render cleanly", () => {
  const newIds = [
    "onboarding-welcome",
    "cookie-preferences",
    "ai-translation",
    "empty-trash",
    "referral-gift",
    "theme-switcher",
  ];
  for (const id of newIds) {
    const s = getSpot(id);
    assert.ok(s, `Missing new spot: ${id}`);
    const svg = renderSpotById(id, { theme: "auto", accent: "#2563EB", trigger: "hover" });
    assert.ok(svg.includes(`data-spot="${id}"`));
  }
});

test("all 6 SVG-native big-tech style variants render distinct valid SVGs across light and dark", () => {
  const outputs = new Set();
  for (const v of EXPECTED_VARIANTS) {
    const svgLight = renderSpotById("ai-thinking", { accent: "#2563EB", theme: "light", variant: v, trigger: "hover" });
    const svgDark = renderSpotById("ai-thinking", { accent: "#2563EB", theme: "dark", style: v, trigger: "hover" });
    assert.ok(svgLight.includes(`data-variant="${v}"`), `Missing data-variant for ${v}`);
    assert.ok(svgDark.includes(`data-variant="${v}"`), `Missing style alias support for ${v}`);
    assert.ok(svgLight.includes(`cs-style-${v}`));
    outputs.add(svgLight);
    outputs.add(svgDark);
  }
  assert.equal(outputs.size, 12, "Expected 12 distinct outputs across 6 variants x 2 themes");
});

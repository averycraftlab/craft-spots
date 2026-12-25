import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  spots,
  CATEGORIES,
  PALETTES,
  getSpot,
  renderSpot,
  renderSpotById,
  searchSpots,
  deriveTokens,
} from "../src/index.js";
import { checkDistinctness, evaluateSpotMetrics } from "../scripts/measure.js";
import * as corePkg from "../packages/core/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

test("library contains at least 108 distinct spots across 10 categories", () => {
  assert.ok(spots.length >= 108, `Expected >= 108 spots, got ${spots.length}`);
  assert.equal(CATEGORIES.length, 10);

  const ids = new Set();
  const names = new Set();
  for (const s of spots) {
    assert.ok(s.id && /^[a-z0-9-]+$/.test(s.id), `Invalid id: ${s.id}`);
    assert.ok(!ids.has(s.id), `Duplicate id: ${s.id}`);
    ids.add(s.id);

    assert.ok(s.name && !names.has(s.name), `Duplicate or empty name: ${s.name}`);
    names.add(s.name);

    assert.ok(s.nameZh && s.nameZh.length > 0, `Missing Chinese name for ${s.id}`);
    assert.ok(Array.isArray(s.keywords) && s.keywords.length >= 3, `Too few keywords for ${s.id}`);
    assert.ok(s.description && s.description.length > 10, `Missing description for ${s.id}`);
    assert.ok(s.motionSummary && s.motionSummary.length > 10, `Missing motionSummary for ${s.id}`);
  }
});

test("every spot renders unique, valid standalone SVG with scoped IDs and motion", () => {
  const distinct = checkDistinctness(spots, renderSpot);
  assert.equal(distinct.duplicates.length, 0, `Found duplicate SVGs: ${JSON.stringify(distinct.duplicates)}`);
  assert.equal(distinct.uniqueCount, spots.length);

  for (const s of spots) {
    const svg = renderSpot(s, { accent: "#10B981", theme: "auto", trigger: "hover" });
    assert.ok(svg.startsWith("<svg "), `SVG must start with <svg for ${s.id}`);
    assert.ok(svg.endsWith("</svg>"), `SVG must end with </svg> for ${s.id}`);
    assert.ok(svg.includes(`id="cs-${s.id}-`), `Missing scoped ID for ${s.id}`);
    assert.ok(svg.includes('viewBox="0 0 240 180"'), `Missing viewBox for ${s.id}`);
    assert.ok(svg.includes("cs-anim"), `Missing animation class for ${s.id}`);
    assert.ok(svg.includes("prefers-reduced-motion:reduce"), `Missing reduced-motion rule for ${s.id}`);
  }
});

test("deriveTokens derives distinct light and dark palettes from a single accent", () => {
  for (const p of Object.values(PALETTES)) {
    const ed = deriveTokens(p.hex, "editorial", "cs-test");
    assert.equal(ed.light["--cs-ink"], "#18181B");
    assert.equal(ed.dark["--cs-ink"], "#F4F4F5");
    assert.equal(ed.light["--cs-surface"], "#FFFFFF");
    assert.equal(ed.dark["--cs-surface"], "#18181B");

    const lay = deriveTokens(p.hex, "layered", "cs-test");
    assert.equal(lay.light["--cs-accent"], "url(#cs-test-acc)");
    assert.equal(lay.dark["--cs-surface"], "url(#cs-test-surf)");
    assert.notEqual(lay.light["--cs-ink"], lay.dark["--cs-ink"]);
  }
});

test("searchSpots matches English, Chinese, and category filters", () => {
  assert.ok(searchSpots("收件箱").some((s) => s.id === "empty-inbox"));
  assert.ok(searchSpots("404").some((s) => s.id === "error-404"));
  assert.ok(searchSpots("", "ai").every((s) => s.category === "ai"));
  assert.equal(searchSpots("", "ai").length, 13);
});

test("evaluateSpotMetrics catches clipping, missing motion, and low visibility", () => {
  const good = evaluateSpotMetrics({
    id: "test-ok",
    bbox: { x: 40, y: 30, width: 160, height: 120 },
    animatedNodes: 2,
    activeAnimations: 2,
    lightVisibleRatio: 0.32,
    darkVisibleRatio: 0.38,
    smallVisibleRatio: 0.31,
  });
  assert.equal(good.pass, true);

  const bad = evaluateSpotMetrics({
    id: "test-bad",
    bbox: { x: -20, y: 30, width: 300, height: 120 },
    animatedNodes: 0,
    activeAnimations: 0,
    lightVisibleRatio: 0.01,
    darkVisibleRatio: 0.01,
    smallVisibleRatio: 0.01,
  });
  assert.equal(bad.pass, false);
  assert.ok(bad.issues.length >= 4);
});

test("built packages and static SVG exports match source of truth", () => {
  assert.equal(corePkg.spots.length, spots.length);
  const rendered = corePkg.renderSpotById("ai-thinking", { theme: "dark", accent: "#6366F1" });
  assert.ok(rendered.includes('data-spot="ai-thinking"'));

  const manifestPath = path.join(ROOT, "packages/static/manifest.json");
  assert.ok(fs.existsSync(manifestPath), "packages/static/manifest.json must exist");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  assert.equal(manifest.count, spots.length);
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
    const svg = renderSpotById(id, { theme: "auto", accent: "#6366F1", trigger: "hover" });
    assert.ok(svg.includes(`data-spot="${id}"`));
  }
});

test("all 4 style variants render distinct valid SVGs with scoped defs and zero collisions", () => {
  const variants = ["layered", "duotone", "glass", "editorial"];
  const outputs = new Set();
  for (const v of variants) {
    const svgLight = renderSpotById("ai-thinking", { accent: "#6366F1", theme: "light", variant: v, trigger: "hover" });
    const svgDark = renderSpotById("ai-thinking", { accent: "#6366F1", theme: "dark", style: v, trigger: "hover" });
    assert.ok(svgLight.includes(`data-variant="${v}"`), `Missing data-variant for ${v}`);
    assert.ok(svgDark.includes(`data-variant="${v}"`), `Missing style alias support for ${v}`);
    assert.ok(svgLight.includes(`cs-style-${v}`));
    outputs.add(svgLight);
    outputs.add(svgDark);
    if (v === "layered" || v === "glass" || v === "editorial") {
      assert.ok(svgLight.includes("<defs>"), `Expected <defs> for ${v}`);
    }
  }
  assert.equal(outputs.size, 8, "Expected 8 distinct outputs across 4 variants x 2 themes");
});

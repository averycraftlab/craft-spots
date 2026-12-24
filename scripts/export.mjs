#!/usr/bin/env node
/**
 * craft-spots — Export standalone static SVG files (light & dark) to packages/static/
 * Usage:
 *   node scripts/export.mjs
 *   node scripts/export.mjs --accent #10B981
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spots, renderSpot } from "../src/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const STATIC_DIR = path.join(ROOT, "packages/static");

let accent = "#6366F1";
for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i] === "--accent" && process.argv[i + 1]) {
    accent = process.argv[++i];
  }
}

const lightDir = path.join(STATIC_DIR, "light");
const darkDir = path.join(STATIC_DIR, "dark");
fs.mkdirSync(lightDir, { recursive: true });
fs.mkdirSync(darkDir, { recursive: true });

const manifest = [];
for (const spot of spots) {
  const lightSvg = renderSpot(spot, { accent, theme: "light", trigger: "hover" });
  const darkSvg = renderSpot(spot, { accent, theme: "dark", trigger: "hover" });
  fs.writeFileSync(path.join(lightDir, `${spot.id}.svg`), lightSvg);
  fs.writeFileSync(path.join(darkDir, `${spot.id}.svg`), darkSvg);
  manifest.push({
    id: spot.id,
    name: spot.name,
    nameZh: spot.nameZh,
    category: spot.category,
    light: `light/${spot.id}.svg`,
    dark: `dark/${spot.id}.svg`,
  });
}

fs.writeFileSync(path.join(STATIC_DIR, "manifest.json"), JSON.stringify({ accent, count: manifest.length, spots: manifest }, null, 2) + "\n");
console.log(`Exported ${manifest.length} light + ${manifest.length} dark standalone SVGs to packages/static/`);

#!/usr/bin/env node
/**
 * craft-spots — Export standalone animated SVGs (light & dark) to packages/static/
 * Usage:
 *   node scripts/export.mjs [--accent #2563EB] [--variant saas-lofi-duotone] [--all-variants]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spots, renderSpot, normalizeVariant, STYLES, DEFAULT_VARIANT } from "../src/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const STATIC_DIR = path.join(ROOT, "packages/static");

let accent = "#2563EB";
let variant = DEFAULT_VARIANT;
let allVariants = false;

for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i] === "--accent" && process.argv[i + 1]) {
    accent = process.argv[++i];
  } else if ((process.argv[i] === "--variant" || process.argv[i] === "--style") && process.argv[i + 1]) {
    variant = normalizeVariant(process.argv[++i]);
  } else if (process.argv[i] === "--all-variants") {
    allVariants = true;
  }
}

function exportVariant(v, baseDir) {
  const lightDir = path.join(baseDir, "light");
  const darkDir = path.join(baseDir, "dark");
  fs.mkdirSync(lightDir, { recursive: true });
  fs.mkdirSync(darkDir, { recursive: true });

  const manifest = [];
  for (const spot of spots) {
    const lightSvg = renderSpot(spot, { accent, theme: "light", variant: v, trigger: "hover" });
    const darkSvg = renderSpot(spot, { accent, theme: "dark", variant: v, trigger: "hover" });
    fs.writeFileSync(path.join(lightDir, `${spot.id}.svg`), lightSvg);
    fs.writeFileSync(path.join(darkDir, `${spot.id}.svg`), darkSvg);
    manifest.push({
      id: spot.id,
      name: spot.name,
      nameZh: spot.nameZh,
      category: spot.category,
      variant: v,
      light: `light/${spot.id}.svg`,
      dark: `dark/${spot.id}.svg`,
    });
  }
  fs.writeFileSync(
    path.join(baseDir, "manifest.json"),
    JSON.stringify({ accent, variant: v, count: manifest.length, spots: manifest }, null, 2) + "\n"
  );
  return manifest.length;
}

if (allVariants) {
  let total = 0;
  for (const st of STYLES) {
    total += exportVariant(st.id, path.join(STATIC_DIR, st.id));
  }
  exportVariant(DEFAULT_VARIANT, STATIC_DIR);
  console.log(`Exported ${total} spots × light/dark across all ${STYLES.length} variants to packages/static/<variant>/, plus default ${DEFAULT_VARIANT} copies in packages/static/{light,dark}/`);
} else {
  const n = exportVariant(variant, STATIC_DIR);
  console.log(`Exported ${n} light + ${n} dark (${variant}) standalone SVGs to packages/static/`);
}

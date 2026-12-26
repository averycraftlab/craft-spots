#!/usr/bin/env node
/**
 * Zip each style's light + dark static SVGs for gallery download.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { STYLES } from "../src/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "docs/downloads");
fs.mkdirSync(OUT, { recursive: true });

for (const style of STYLES) {
  const src = path.join(ROOT, "packages/static", style.id);
  if (!fs.existsSync(path.join(src, "light"))) {
    throw new Error(`Missing static export for ${style.id}. Run npm run export first.`);
  }
  const zipPath = path.join(OUT, `craft-spots-${style.id}.zip`);
  if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);
  execFileSync("zip", ["-qr", zipPath, "light", "dark", "manifest.json"], { cwd: src });
  console.log(`Packed ${style.id} -> ${path.relative(ROOT, zipPath)}`);
}

#!/usr/bin/env node
/**
 * craft-spots CLI — list, search, and export animated SVG spots without a bundler.
 *
 *   npx -y github:averycraftlab/craft-spots
 *   npx -y github:averycraftlab/craft-spots list --category empty
 *   npx -y github:averycraftlab/craft-spots search inbox
 *   npx -y github:averycraftlab/craft-spots svg empty-inbox --variant notion-ink --theme light
 *   npx -y github:averycraftlab/craft-spots gif empty-inbox --variant linear-micro-ui --out empty-inbox.gif
 */
import fs from "node:fs";
import path from "node:path";
import { spots, searchSpots, getSpot, renderSpotById, STYLES, CATEGORIES, DEFAULT_VARIANT, normalizeVariant } from "../src/index.js";

const HELP = `craft-spots — 108 animated UI spot illustrations × 6 SVG-native styles

Usage:
  craft-spots                         Show this help
  craft-spots list [--category id]    List illustration ids
  craft-spots search <query>          Search by English, Chinese, or keyword
  craft-spots svg <id> [options]      Print or write one SVG
  craft-spots gif <id> [options]      Write a looping animated GIF
  craft-spots styles                  List the 6 approved variants

SVG options:
  --variant <id>     ${STYLES.map((s) => s.id).join(" | ")}
  --theme <id>       light | dark | auto   (default: auto)
  --accent <#hex>    Brand accent (default: #2563EB)
  --trigger <id>     hover | always | auto | none
  --out <file>       Write SVG to a file instead of stdout

GIF options:
  --variant <id>     ${STYLES.map((s) => s.id).join(" | ")}
  --theme <id>       light | dark          (default: the style's native surface)
  --accent <#hex>    Brand accent (default: #2563EB)
  --empty-state      Export the composed empty state: spot, title, body, and CTA
  --out <file>       Write GIF to a file (default: <id>.gif)

Install in an app (packages are not on npm yet):
  npm install github:averycraftlab/craft-spots
  import { EmptyInbox } from "craft-spots/react";

Gallery: https://averycraftlab.github.io/craft-spots/
`;

function parseFlags(argv) {
  const flags = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--category" || token === "--variant" || token === "--style" || token === "--theme" || token === "--accent" || token === "--trigger" || token === "--out") {
      flags[token.slice(2)] = argv[++i];
    } else if (token.startsWith("--")) {
      flags[token.slice(2)] = true;
    } else {
      flags._.push(token);
    }
  }
  return flags;
}

function printSpot(spot) {
  process.stdout.write(`${spot.id.padEnd(22)} ${spot.category.padEnd(12)} ${spot.name}\n`);
}

async function main() {
  const flags = parseFlags(process.argv.slice(2));
  const cmd = flags._[0] || "help";

  if (cmd === "help" || cmd === "--help" || cmd === "-h") {
    process.stdout.write(HELP);
    return;
  }

  if (cmd === "styles") {
    for (const style of STYLES) {
      process.stdout.write(`${style.id.padEnd(22)} ${style.name}  (${style.surface})\n`);
    }
    return;
  }

  if (cmd === "list") {
    const category = flags.category || "all";
    const list = category === "all" ? spots : spots.filter((s) => s.category === category);
    if (!list.length) {
      const known = CATEGORIES.map((c) => c.id).join(", ");
      console.error(`No spots in category "${category}". Known: ${known}`);
      process.exit(1);
    }
    for (const spot of list) printSpot(spot);
    process.stdout.write(`\n${list.length} spots\n`);
    return;
  }

  if (cmd === "search") {
    const query = flags._.slice(1).join(" ");
    if (!query) {
      console.error("Usage: craft-spots search <query>");
      process.exit(1);
    }
    const list = searchSpots(query, flags.category || "all");
    for (const spot of list) printSpot(spot);
    process.stdout.write(`\n${list.length} match${list.length === 1 ? "" : "es"}\n`);
    return;
  }

  if (cmd === "svg") {
    const id = flags._[1];
    if (!id || !getSpot(id)) {
      console.error(id ? `Unknown spot "${id}". Try: craft-spots search ${id}` : "Usage: craft-spots svg <id>");
      process.exit(1);
    }
    const svg = renderSpotById(id, {
      variant: normalizeVariant(flags.variant || flags.style || DEFAULT_VARIANT),
      theme: flags.theme || "auto",
      accent: flags.accent || "#2563EB",
      trigger: flags.trigger || "hover",
    });
    if (flags.out) {
      const outPath = path.resolve(flags.out);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, svg);
      process.stderr.write(`Wrote ${outPath}\n`);
    } else {
      process.stdout.write(svg + "\n");
    }
    return;
  }

  if (cmd === "gif") {
    const id = flags._[1];
    if (!id || !getSpot(id)) {
      console.error(id ? `Unknown spot "${id}". Try: craft-spots search ${id}` : "Usage: craft-spots gif <id> --out <file>");
      process.exit(1);
    }
    const outPath = path.resolve(flags.out || `${id}.gif`);
    try {
      const { exportSpotGif } = await import("../scripts/export-gif.mjs");
      const gif = await exportSpotGif({
        id,
        variant: flags.variant || flags.style || DEFAULT_VARIANT,
        theme: flags.theme,
        accent: flags.accent,
        emptyState: Boolean(flags["empty-state"]),
      });
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, gif);
      process.stderr.write(`Wrote ${outPath}\n`);
    } catch (error) {
      console.error(error && error.message ? error.message : String(error));
      process.exit(1);
    }
    return;
  }

  console.error(`Unknown command "${cmd}"\n`);
  process.stdout.write(HELP);
  process.exit(1);
}

main();

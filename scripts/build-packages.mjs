#!/usr/bin/env node
/**
 * craft-spots — Build multi-framework packages (core, react, vue, svelte) + docs/spots-bundle.js
 * from the single source of truth in src/.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spots, CATEGORIES, PALETTES, renderSpot } from "../src/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function toPascal(id) {
  return id
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function writeOut(relPath, content) {
  const full = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}

// Pre-render pure inner SVG bodies for each spot so packages are self-contained and fast
const serializedSpots = spots.map((s) => ({
  id: s.id,
  name: s.name,
  nameZh: s.nameZh,
  category: s.category,
  keywords: s.keywords,
  description: s.description,
  motionSummary: s.motionSummary,
  svg: s.render({ scope: "cs-" + s.id }),
}));

const engineSrc = fs.readFileSync(path.join(ROOT, "src/engine.js"), "utf8");

// ---------------------------------------------------------------------------
// 1. packages/core
// ---------------------------------------------------------------------------
const coreDataJs = `export const CATEGORIES = ${JSON.stringify(CATEGORIES, null, 2)};\nexport const spots = ${JSON.stringify(serializedSpots)};\n`;

const coreIndexJs = `import { renderSpot, deriveTokens, normalizeVariant, PALETTES, STYLES, VIEWBOX, WIDTH, HEIGHT } from "./engine.js";
import { spots, CATEGORIES } from "./data.js";

export const spotMap = new Map(spots.map((s) => [s.id, s]));

export function getSpot(id) {
  return spotMap.get(id) || null;
}

export function renderSpotById(id, options = {}) {
  const spot = getSpot(id);
  if (!spot) throw new Error(\`Unknown craft-spots illustration: "\${id}"\`);
  return renderSpot(spot, options);
}

export function searchSpots(query = "", category = "all") {
  const q = String(query || "").trim().toLowerCase();
  return spots.filter((s) => {
    if (category && category !== "all" && s.category !== category) return false;
    if (!q) return true;
    const hay = [s.id, s.name, s.nameZh, s.category, s.description, ...(s.keywords || [])].join(" ").toLowerCase();
    return hay.includes(q);
  });
}

export { renderSpot, deriveTokens, normalizeVariant, PALETTES, STYLES, VIEWBOX, WIDTH, HEIGHT, spots, CATEGORIES };
`;

const coreWebComponentJs = `import { renderSpotById } from "./index.js";

export class CraftSpotElement extends HTMLElement {
  static get observedAttributes() {
    return ["name", "accent", "theme", "variant", "trigger", "width", "height"];
  }
  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    this.render();
  }
  render() {
    const name = this.getAttribute("name") || "ai-thinking";
    const accent = this.getAttribute("accent") || "#6366F1";
    const theme = this.getAttribute("theme") || "auto";
    const variant = this.getAttribute("variant") || "layered";
    const trigger = this.getAttribute("trigger") || "hover";
    const width = this.getAttribute("width") || 240;
    const height = this.getAttribute("height") || 180;
    try {
      this.innerHTML = renderSpotById(name, { accent, theme, variant, trigger, width, height });
    } catch (err) {
      this.textContent = String(err.message || err);
    }
  }
}

export function defineCraftSpot(tagName = "craft-spot") {
  if (typeof customElements !== "undefined" && !customElements.get(tagName)) {
    customElements.define(tagName, CraftSpotElement);
  }
}

defineCraftSpot();
`;

const spotIdUnion = serializedSpots.map((s) => JSON.stringify(s.id)).join(" | ");

const coreDts = `export type SpotId = ${spotIdUnion};
export type SpotTheme = "light" | "dark" | "auto";
export type SpotVariant = "layered" | "duotone" | "glass" | "editorial";
export type SpotTrigger = "hover" | "always" | "auto" | "none";

export interface SpotDescriptor {
  id: SpotId;
  name: string;
  nameZh: string;
  category: string;
  keywords: string[];
  description: string;
  motionSummary: string;
  svg: string;
}

export interface RenderSpotOptions {
  accent?: string;
  theme?: SpotTheme;
  variant?: SpotVariant;
  style?: SpotVariant;
  trigger?: SpotTrigger;
  width?: number | string;
  height?: number | string;
  className?: string;
  scopeId?: string;
  active?: boolean;
}

export const PALETTES: Record<string, { name: string; hex: string }>;
export const STYLES: { id: SpotVariant; name: string; nameZh: string }[];
export const CATEGORIES: { id: string; name: string; nameZh: string }[];\nexport const spots: SpotDescriptor[];
export const spotMap: Map<string, SpotDescriptor>;
export function getSpot(id: string): SpotDescriptor | null;
export function renderSpot(spot: SpotDescriptor, options?: RenderSpotOptions): string;
export function renderSpotById(id: SpotId, options?: RenderSpotOptions): string;
export function searchSpots(query?: string, category?: string): SpotDescriptor[];
export function deriveTokens(accentHex?: string): { light: Record<string, string>; dark: Record<string, string> };
`;

writeOut("packages/core/engine.js", engineSrc);
writeOut("packages/core/data.js", coreDataJs);
writeOut("packages/core/index.js", coreIndexJs);
writeOut("packages/core/web-component.js", coreWebComponentJs);
writeOut("packages/core/index.d.ts", coreDts);
writeOut(
  "packages/core/package.json",
  JSON.stringify(
    {
      name: "@craft-spots/core",
      version: "0.2.0",
      type: "module",
      main: "./index.js",
      types: "./index.d.ts",
      exports: {
        ".": { import: "./index.js", types: "./index.d.ts" },
        "./web-component": "./web-component.js",
      },
      license: "MIT",
    },
    null,
    2
  ) + "\n"
);

// ---------------------------------------------------------------------------
// 2. packages/react
// ---------------------------------------------------------------------------
const reactNamedExports = serializedSpots
  .map((s) => `export const ${toPascal(s.id)} = (props) => CraftSpot({ ...props, name: ${JSON.stringify(s.id)} });`)
  .join("\n");

const reactIndexJs = `import React from "react";
import { renderSpotById } from "../core/index.js";

export function CraftSpot({
  name,
  accent = "#6366F1",
  theme = "auto",
  variant = "layered",
  trigger = "hover",
  width = 240,
  height = 180,
  className = "",
  style,
  ...rest
}) {
  const html = renderSpotById(name, { accent, theme, variant, trigger, width, height, className });
  return React.createElement("span", {
    ...rest,
    style: { display: "inline-block", lineHeight: 0, ...style },
    dangerouslySetInnerHTML: { __html: html },
  });
}

${reactNamedExports}
`;

const reactNamedTypes = serializedSpots
  .map((s) => `export const ${toPascal(s.id)}: React.FC<Omit<CraftSpotProps, "name">>;`)
  .join("\n");

const reactDts = `import type * as React from "react";
import type { SpotId, SpotTheme, SpotTrigger, SpotVariant } from "../core/index.js";

export interface CraftSpotProps extends React.HTMLAttributes<HTMLSpanElement> {
  name: SpotId;
  accent?: string;
  theme?: SpotTheme;
  variant?: SpotVariant;
  trigger?: SpotTrigger;
  width?: number | string;
  height?: number | string;
}

export const CraftSpot: React.FC<CraftSpotProps>;
${reactNamedTypes}
`;

writeOut("packages/react/index.js", reactIndexJs);
writeOut("packages/react/index.d.ts", reactDts);
writeOut(
  "packages/react/package.json",
  JSON.stringify(
    {
      name: "@craft-spots/react",
      version: "0.2.0",
      type: "module",
      main: "./index.js",
      types: "./index.d.ts",
      peerDependencies: { react: ">=18.0.0" },
      license: "MIT",
    },
    null,
    2
  ) + "\n"
);

// ---------------------------------------------------------------------------
// 3. packages/vue
// ---------------------------------------------------------------------------
const vueIndexJs = `import { defineComponent, h } from "vue";
import { renderSpotById } from "../core/index.js";

export const CraftSpot = defineComponent({
  name: "CraftSpot",
  props: {
    name: { type: String, required: true },
    accent: { type: String, default: "#6366F1" },
    theme: { type: String, default: "auto" },
    variant: { type: String, default: "layered" },
    trigger: { type: String, default: "hover" },
    width: { type: [Number, String], default: 240 },
    height: { type: [Number, String], default: 180 },
  },
  setup(props) {
    return () =>
      h("span", {
        style: { display: "inline-block", lineHeight: 0 },
        innerHTML: renderSpotById(props.name, {
          accent: props.accent,
          theme: props.theme,
          variant: props.variant,
          trigger: props.trigger,
          width: props.width,
          height: props.height,
        }),
      });
  },
});

export default CraftSpot;
`;

const vueDts = `import type { DefineComponent } from "vue";
import type { SpotId, SpotTheme, SpotTrigger, SpotVariant } from "../core/index.js";

export interface CraftSpotVueProps {
  name: SpotId;
  accent?: string;
  theme?: SpotTheme;
  variant?: SpotVariant;
  trigger?: SpotTrigger;
  width?: number | string;
  height?: number | string;
}

export const CraftSpot: DefineComponent<CraftSpotVueProps>;
export default CraftSpot;
`;

writeOut("packages/vue/index.js", vueIndexJs);
writeOut("packages/vue/index.d.ts", vueDts);
writeOut(
  "packages/vue/package.json",
  JSON.stringify(
    {
      name: "@craft-spots/vue",
      version: "0.2.0",
      type: "module",
      main: "./index.js",
      types: "./index.d.ts",
      peerDependencies: { vue: ">=3.0.0" },
      license: "MIT",
    },
    null,
    2
  ) + "\n"
);

// ---------------------------------------------------------------------------
// 4. packages/svelte
// ---------------------------------------------------------------------------
const svelteComp = `<script>
  import { renderSpotById } from "../core/index.js";

  let {
    name = "ai-thinking",
    accent = "#6366F1",
    theme = "auto",
    variant = "layered",
    trigger = "hover",
    width = 240,
    height = 180,
    class: className = "",
  } = $props();

  let svg = $derived(renderSpotById(name, { accent, theme, variant, trigger, width, height, className }));
</script>

<span style="display:inline-block;line-height:0">{@html svg}</span>
`;

writeOut("packages/svelte/CraftSpot.svelte", svelteComp);
writeOut("packages/svelte/index.js", 'export { default as CraftSpot } from "./CraftSpot.svelte";\n');
writeOut(
  "packages/svelte/package.json",
  JSON.stringify(
    {
      name: "@craft-spots/svelte",
      version: "0.2.0",
      type: "module",
      main: "./index.js",
      svelte: "./index.js",
      peerDependencies: { svelte: ">=5.0.0" },
      license: "MIT",
    },
    null,
    2
  ) + "\n"
);

// ---------------------------------------------------------------------------
// 5. docs/spots-bundle.js (Self-contained IIFE for GitHub Pages gallery)
// ---------------------------------------------------------------------------
const cleanEngineBody = engineSrc.replace(/^export /gm, "");
const docsBundle = `(function (global) {
  "use strict";
${cleanEngineBody}
  const CATEGORIES = ${JSON.stringify(CATEGORIES)};
  const spots = ${JSON.stringify(serializedSpots)};
  const spotMap = new Map(spots.map((s) => [s.id, s]));

  function getSpot(id) {
    return spotMap.get(id) || null;
  }

  function renderSpotById(id, options) {
    const spot = getSpot(id);
    if (!spot) throw new Error("Unknown spot: " + id);
    return renderSpot(spot, options);
  }

  function searchSpots(query, category) {
    const q = String(query || "").trim().toLowerCase();
    return spots.filter((s) => {
      if (category && category !== "all" && s.category !== category) return false;
      if (!q) return true;
      const hay = [s.id, s.name, s.nameZh, s.category, s.description, ...(s.keywords || [])].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }

  global.CraftSpots = {
    PALETTES,
    STYLES,
    CATEGORIES,
    spots,
    getSpot,
    renderSpot,
    renderSpotById,
    searchSpots,
    deriveTokens,
  };
})(typeof window !== "undefined" ? window : globalThis);
`;

writeOut("docs/spots-bundle.js", docsBundle);

console.log(`Built packages (core, react, vue, svelte) + docs/spots-bundle.js for ${serializedSpots.length} spots.`);

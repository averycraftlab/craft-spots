/**
 * Copy-paste snippets for the gallery and README examples.
 * Every generated snippet must be complete and syntactically usable.
 */

export function toPascal(id) {
  return String(id)
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

export function buildSnippet(spot, tab, options = {}) {
  const id = spot.id;
  const name = spot.name || id;
  const comp = toPascal(id);
  const accent = options.accent || "#2563EB";
  const theme = options.theme || "auto";
  const variant = options.variant || "saas-lofi-duotone";
  const trigger = options.trigger || "hover";
  const svg = options.svg || "";

  switch (tab) {
    case "react":
      return [
        "// npm install github:averycraftlab/craft-spots",
        `import { ${comp} } from "craft-spots/react";`,
        "",
        "export function EmptyState() {",
        "  return (",
        `    <${comp}`,
        `      accent="${accent}"`,
        `      variant="${variant}"`,
        `      theme="${theme}"`,
        `      trigger="${trigger}"`,
        "    />",
        "  );",
        "}",
      ].join("\n");
    case "vue":
      return [
        "<script setup>",
        "// npm install github:averycraftlab/craft-spots",
        'import { CraftSpot } from "craft-spots/vue";',
        "</" + "script>",
        "",
        "<template>",
        "  <CraftSpot",
        `    name="${id}"`,
        `    accent="${accent}"`,
        `    variant="${variant}"`,
        `    theme="${theme}"`,
        `    trigger="${trigger}"`,
        "  />",
        "</template>",
      ].join("\n");
    case "svelte":
      return [
        "<script>",
        "  // npm install github:averycraftlab/craft-spots",
        '  import { CraftSpot } from "craft-spots/svelte";',
        "</" + "script>",
        "",
        "<CraftSpot",
        `  name="${id}"`,
        `  accent="${accent}"`,
        `  variant="${variant}"`,
        `  theme="${theme}"`,
        `  trigger="${trigger}"`,
        "/>",
      ].join("\n");
    case "wc":
      return [
        '<script type="module" src="https://cdn.jsdelivr.net/gh/averycraftlab/craft-spots@main/packages/core/web-component.js"></' + "script>",
        "",
        "<craft-spot",
        `  name="${id}"`,
        `  accent="${accent}"`,
        `  variant="${variant}"`,
        `  theme="${theme}"`,
        `  trigger="${trigger}"`,
        "></craft-spot>",
      ].join("\n");
    case "svg":
      return svg;
    case "prompt":
      return [
        `Using the craft-spots skill (PROMPT.md + src/primitives.js), draw a new animated spot illustration matching "${id}" (${name}) in variant "${variant}" with accent ${accent}.`,
        `Then verify across all 6 styles via: node scripts/check.mjs --all-variants --only <new-id> --with ${id}`,
      ].join("\n");
    default:
      return "";
  }
}

function countChar(text, ch) {
  return [...text].filter((c) => c === ch).length;
}

export function assertSnippetValid(snippet, tab, spotId) {
  const text = String(snippet || "");
  const issues = [];
  if (!text.trim()) issues.push("empty snippet");

  if (tab === "react") {
    if (!text.includes('from "craft-spots/react"')) issues.push("missing craft-spots/react import");
    if (!text.includes("export function EmptyState()")) issues.push("missing EmptyState function");
    if (!/return \(\s*<[A-Z][\w]*[\s\S]*\/>\s*\);/.test(text)) issues.push("JSX return is incomplete");
    if (countChar(text, "{") !== countChar(text, "}")) issues.push("unbalanced braces");
    if (!text.trim().endsWith("}")) issues.push("missing closing function brace");
    if (/\n\/>;/.test(text) && !text.includes("/>\n  );")) issues.push("JSX close split from return");
  } else if (tab === "vue") {
    if (!text.includes("<script setup>")) issues.push("missing script setup");
    if (!text.includes("</" + "script>")) issues.push("missing script close");
    if (!text.includes("<template>") || !text.includes("</template>")) issues.push("missing template");
    if (!text.includes(`name="${spotId}"`)) issues.push("missing spot name");
    if (!/<CraftSpot[\s\S]*\/>/.test(text)) issues.push("CraftSpot tag is incomplete");
  } else if (tab === "svelte") {
    if (!text.includes("<script>")) issues.push("missing script");
    if (!text.includes("</" + "script>")) issues.push("missing script close");
    if (!text.includes(`name="${spotId}"`)) issues.push("missing spot name");
    if (!/<CraftSpot[\s\S]*\/>/.test(text)) issues.push("CraftSpot tag is incomplete");
  } else if (tab === "wc") {
    if (!text.includes("<script type=\"module\"")) issues.push("missing module script");
    if (!text.includes("</" + "script>")) issues.push("missing script close");
    if (!text.includes(`name="${spotId}"`)) issues.push("missing spot name");
    if (!text.includes("</craft-spot>")) issues.push("missing craft-spot close");
  } else if (tab === "svg") {
    if (!text.startsWith("<svg ")) issues.push("SVG must start with <svg");
    if (!text.trim().endsWith("</svg>")) issues.push("SVG must end with </svg>");
    if (spotId && !text.includes(`data-spot="${spotId}"`)) issues.push("SVG missing data-spot");
  } else if (tab === "prompt") {
    if (spotId && !text.includes(spotId)) issues.push("prompt missing spot id");
    if (!text.includes("scripts/check.mjs")) issues.push("prompt missing check command");
  } else {
    issues.push(`unknown tab ${tab}`);
  }

  return { ok: issues.length === 0, issues };
}

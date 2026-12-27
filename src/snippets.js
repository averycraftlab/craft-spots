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

function emptyCopyFor(spot, options = {}) {
  if (options.copy && options.copy.title) return options.copy;
  const raw = (spot && spot.emptyCopy) || {};
  if ((options.lang || "en") === "zh") {
    return {
      title: raw.titleZh || raw.title || spot.nameZh || spot.name || spot.id,
      body: raw.bodyZh || raw.body || "",
      cta: raw.ctaZh || raw.cta || "Continue",
    };
  }
  return {
    title: raw.title || spot.name || spot.id,
    body: raw.body || "",
    cta: raw.cta || "Continue",
  };
}

function escapeText(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("{", "&#123;")
    .replaceAll("}", "&#125;");
}

function emptyLook(options = {}) {
  const variant = options.variant || "saas-lofi-duotone";
  const theme = options.theme || "auto";
  const accent = options.accent || "#2563EB";
  const darkNative = variant === "linear-micro-ui" || variant === "monochrome-glass";
  const dark = theme === "dark" || darkNative;
  const background = darkNative
    ? variant === "monochrome-glass"
      ? "#0E1016"
      : "#0A0B10"
    : dark
      ? "#0b1220"
      : "transparent";
  return {
    wrap: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      textAlign: "center",
      padding: "32px 16px",
      background,
      color: dark ? "#f8fafc" : "#0f172a",
      fontFamily: "Inter, system-ui, sans-serif",
    },
    title: {
      margin: "12px 0 8px",
      fontSize: "22px",
      letterSpacing: "-0.02em",
      color: dark ? "#f8fafc" : "#0f172a",
    },
    body: {
      margin: "0 0 16px",
      maxWidth: "320px",
      lineHeight: "1.5",
      color: dark ? "#94a3b8" : "#64748b",
    },
    button: {
      background: accent,
      color: "#fff",
      border: "0",
      borderRadius: "8px",
      padding: "8px 14px",
      fontWeight: "600",
      cursor: "pointer",
    },
  };
}

function cssProp(name) {
  return name.replace(/[A-Z]/g, (ch) => "-" + ch.toLowerCase());
}

function htmlStyle(obj, indent) {
  const pad = " ".repeat(indent);
  const lines = Object.entries(obj).map(([key, value]) => pad + cssProp(key) + ": " + value + ";");
  return "\n" + lines.join("\n") + "\n" + " ".repeat(Math.max(indent - 2, 0));
}

function reactStyle(obj, indent) {
  const pad = " ".repeat(indent);
  const lines = Object.entries(obj).map(([key, value]) => pad + key + ": " + JSON.stringify(String(value)) + ",");
  return "{{\n" + lines.join("\n") + "\n" + " ".repeat(Math.max(indent - 2, 0)) + "}}";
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
  const copy = emptyCopyFor(spot, options);
  const title = escapeText(copy.title);
  const body = escapeText(copy.body);
  const cta = escapeText(copy.cta);
  const look = emptyLook({ accent, theme, variant });

  switch (tab) {
    case "react":
      return [
        "// npm install github:averycraftlab/craft-spots",
        `import { ${comp} } from "craft-spots/react";`,
        "",
        "export function EmptyState() {",
        "  return (",
        `    <div className="empty" style=${reactStyle(look.wrap, 6)}>`,
        `      <${comp}`,
        `        accent="${accent}"`,
        `        variant="${variant}"`,
        `        theme="${theme}"`,
        `        trigger="${trigger}"`,
        "      />",
        `      <h2 style=${reactStyle(look.title, 8)}>${title}</h2>`,
        `      <p style=${reactStyle(look.body, 8)}>${body}</p>`,
        `      <button type="button" style=${reactStyle(look.button, 8)}>${cta}</button>`,
        "    </div>",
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
        `  <div class="empty" style="${htmlStyle(look.wrap, 4)}">`,
        "    <CraftSpot",
        `      name="${id}"`,
        `      accent="${accent}"`,
        `      variant="${variant}"`,
        `      theme="${theme}"`,
        `      trigger="${trigger}"`,
        "    />",
        `    <h2 style="${htmlStyle(look.title, 6)}">${title}</h2>`,
        `    <p style="${htmlStyle(look.body, 6)}">${body}</p>`,
        `    <button type="button" style="${htmlStyle(look.button, 6)}">${cta}</button>`,
        "  </div>",
        "</template>",
      ].join("\n");
    case "svelte":
      return [
        "<script>",
        "  // npm install github:averycraftlab/craft-spots",
        '  import { CraftSpot } from "craft-spots/svelte";',
        "</" + "script>",
        "",
        `<div class="empty" style="${htmlStyle(look.wrap, 2)}">`,
        "  <CraftSpot",
        `    name="${id}"`,
        `    accent="${accent}"`,
        `    variant="${variant}"`,
        `    theme="${theme}"`,
        `    trigger="${trigger}"`,
        "  />",
        `  <h2 style="${htmlStyle(look.title, 4)}">${title}</h2>`,
        `  <p style="${htmlStyle(look.body, 4)}">${body}</p>`,
        `  <button type="button" style="${htmlStyle(look.button, 4)}">${cta}</button>`,
        "</div>",
      ].join("\n");
    case "wc":
      return [
        '<script type="module" src="https://cdn.jsdelivr.net/gh/averycraftlab/craft-spots@main/packages/core/web-component.js"></' + "script>",
        "",
        `<div class="empty" style="${htmlStyle(look.wrap, 2)}">`,
        "  <craft-spot",
        `    name="${id}"`,
        `    accent="${accent}"`,
        `    variant="${variant}"`,
        `    theme="${theme}"`,
        `    trigger="${trigger}"`,
        "  ></craft-spot>",
        `  <h2 style="${htmlStyle(look.title, 4)}">${title}</h2>`,
        `  <p style="${htmlStyle(look.body, 4)}">${body}</p>`,
        `  <button type="button" style="${htmlStyle(look.button, 4)}">${cta}</button>`,
        "</div>",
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

function hasEmptyStateLayout(text, tab) {
  if (tab === "react") {
    return (
      text.includes('textAlign: "center"') &&
      text.includes('padding: "32px 16px"') &&
      text.includes('maxWidth: "320px"') &&
      /<button type="button" style=\{\{[\s\S]*background:/.test(text)
    );
  }
  return (
    text.includes("text-align: center") &&
    text.includes("padding: 32px 16px") &&
    text.includes("max-width: 320px") &&
    /<button type="button" style="[\s\S]*background:/.test(text)
  );
}

export function assertSnippetValid(snippet, tab, spotId) {
  const text = String(snippet || "");
  const issues = [];
  if (!text.trim()) issues.push("empty snippet");

  if (tab === "react") {
    if (!text.includes('from "craft-spots/react"')) issues.push("missing craft-spots/react import");
    if (!text.includes("export function EmptyState()")) issues.push("missing EmptyState function");
    if (!/return \(\s*<div[\s\S]*<\/div>\s*\);/.test(text)) issues.push("JSX return is incomplete");
    if (!/<h2[\s\S]+<\/h2>/.test(text)) issues.push("missing empty-state title");
    if (!/<button[\s\S]+<\/button>/.test(text)) issues.push("missing empty-state action");
    if (!hasEmptyStateLayout(text, tab)) issues.push("missing empty-state layout styles");
    if (countChar(text, "{") !== countChar(text, "}")) issues.push("unbalanced braces");
    if (!text.trim().endsWith("}")) issues.push("missing closing function brace");
    if (/\n\/>;/.test(text) && !text.includes("/>\n  );")) issues.push("JSX close split from return");
  } else if (tab === "vue") {
    if (!text.includes("<script setup>")) issues.push("missing script setup");
    if (!text.includes("</" + "script>")) issues.push("missing script close");
    if (!text.includes("<template>") || !text.includes("</template>")) issues.push("missing template");
    if (!text.includes(`name="${spotId}"`)) issues.push("missing spot name");
    if (!/<CraftSpot[\s\S]*\/>/.test(text)) issues.push("CraftSpot tag is incomplete");
    if (!/<h2[\s\S]+<\/h2>/.test(text)) issues.push("missing empty-state title");
    if (!/<button[\s\S]+<\/button>/.test(text)) issues.push("missing empty-state action");
    if (!hasEmptyStateLayout(text, tab)) issues.push("missing empty-state layout styles");
  } else if (tab === "svelte") {
    if (!text.includes("<script>")) issues.push("missing script");
    if (!text.includes("</" + "script>")) issues.push("missing script close");
    if (!text.includes(`name="${spotId}"`)) issues.push("missing spot name");
    if (!/<CraftSpot[\s\S]*\/>/.test(text)) issues.push("CraftSpot tag is incomplete");
    if (!/<h2[\s\S]+<\/h2>/.test(text)) issues.push("missing empty-state title");
    if (!/<button[\s\S]+<\/button>/.test(text)) issues.push("missing empty-state action");
    if (!hasEmptyStateLayout(text, tab)) issues.push("missing empty-state layout styles");
  } else if (tab === "wc") {
    if (!text.includes("<script type=\"module\"")) issues.push("missing module script");
    if (!text.includes("</" + "script>")) issues.push("missing script close");
    if (!text.includes(`name="${spotId}"`)) issues.push("missing spot name");
    if (!text.includes("</craft-spot>")) issues.push("missing craft-spot close");
    if (!/<h2[\s\S]+<\/h2>/.test(text)) issues.push("missing empty-state title");
    if (!/<button[\s\S]+<\/button>/.test(text)) issues.push("missing empty-state action");
    if (!hasEmptyStateLayout(text, tab)) issues.push("missing empty-state layout styles");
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

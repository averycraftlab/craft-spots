/**
 * craft-spots — Deterministic Multi-Style SVG Rendering & Motion Engine (v0.2.0)
 * 4 Switchable Studio Styles: "layered" (default) | "duotone" | "glass" | "editorial"
 * ViewBox: 0 0 240 180 | Safe Zone: x 24..216, y 16..164
 */

export const PALETTES = {
  indigo:  { name: "Indigo",  hex: "#6366F1" },
  emerald: { name: "Emerald", hex: "#10B981" },
  amber:   { name: "Amber",   hex: "#F59E0B" },
  rose:    { name: "Rose",    hex: "#F43F5E" },
  cyan:    { name: "Cyan",    hex: "#06B6D4" },
  violet:  { name: "Violet",  hex: "#8B5CF6" },
  slate:   { name: "Slate",   hex: "#475569" },
};

export const STYLES = [
  { id: "layered",   name: "Layered",   nameZh: "立体分层" },
  { id: "duotone",   name: "Duotone",   nameZh: "现代双色" },
  { id: "glass",     name: "Glass",     nameZh: "磨砂玻璃" },
  { id: "editorial", name: "Editorial", nameZh: "极简线面" },
];

export const VALID_STYLES = new Set(STYLES.map((s) => s.id));
export const VIEWBOX = "0 0 240 180";
export const WIDTH = 240;
export const HEIGHT = 180;

export function normalizeVariant(variantOrStyle) {
  const v = String(variantOrStyle || "layered").toLowerCase().trim();
  return VALID_STYLES.has(v) ? v : "layered";
}

export function parseHex(hex) {
  const clean = String(hex || "#6366F1").trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return {
      r: parseInt(clean[0] + clean[0], 16),
      g: parseInt(clean[1] + clean[1], 16),
      b: parseInt(clean[2] + clean[2], 16),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }
  return { r: 99, g: 102, b: 241 };
}

function clampByte(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function rgbToHex({ r, g, b }) {
  return "#" + [r, g, b].map((v) => clampByte(v).toString(16).padStart(2, "0")).join("");
}

function mixRgb(a, b, t) {
  return {
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  };
}

function rgba(c, a) {
  return `rgba(${clampByte(c.r)}, ${clampByte(c.g)}, ${clampByte(c.b)}, ${a})`;
}

function relativeLuminance({ r, g, b }) {
  const toLinear = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

const WHITE = { r: 255, g: 255, b: 255 };
const BLACK = { r: 9, g: 9, b: 11 };
const SLATE_DARK = { r: 24, g: 24, b: 32 };
const SLATE_LIGHT = { r: 241, g: 245, b: 249 };

/**
 * Derive rich light and dark CSS custom properties for a given accent + style variant.
 */
export function deriveTokens(accentHex = "#6366F1", variantInput = "layered", scope = "cs") {
  const variant = normalizeVariant(variantInput);
  const rgb = parseHex(accentHex);
  const lum = relativeLuminance(rgb);

  const darkAccentRgb =
    lum < 0.14 ? mixRgb(rgb, WHITE, 0.36) : mixRgb(rgb, WHITE, 0.14);
  const strongLightRgb = mixRgb(rgb, BLACK, 0.2);
  const strongDarkRgb = mixRgb(darkAccentRgb, WHITE, 0.2);

  // Subtle accent-harmonized ink for layered & duotone
  const layeredInkLight = rgbToHex(mixRgb(SLATE_DARK, rgb, 0.18));
  const layeredInkDark = rgbToHex(mixRgb({ r: 236, g: 236, b: 244 }, darkAccentRgb, 0.12));

  const duotoneInkLight = rgbToHex(mixRgb(rgb, { r: 15, g: 23, b: 42 }, 0.44));
  const duotoneInkDark = rgbToHex(mixRgb(darkAccentRgb, WHITE, 0.48));

  const baseLight = {
    "--cs-accent-raw": rgbToHex(rgb),
    "--cs-accent-light": rgbToHex(mixRgb(rgb, WHITE, 0.28)),
    "--cs-accent-deep": rgbToHex(mixRgb(rgb, BLACK, 0.16)),
    "--cs-accent": rgbToHex(rgb),
    "--cs-accent-strong": rgbToHex(strongLightRgb),
    "--cs-accent-soft": rgba(rgb, 0.14),
    "--cs-accent-mid": rgba(rgb, 0.28),
    "--cs-accent-faint": rgba(rgb, 0.07),
    "--cs-ink": "#18181B",
    "--cs-ink-muted": "#71717A",
    "--cs-surface": "#FFFFFF",
    "--cs-surface-2": "#F4F4F5",
    "--cs-surface-3": "#E4E4E7",
    "--cs-shadow": "rgba(9, 9, 11, 0.09)",
    "--cs-white": "#FFFFFF",
    "--cs-surf-top": "#FFFFFF",
    "--cs-surf-bot": rgbToHex(mixRgb(SLATE_LIGHT, rgb, 0.05)),
    "--cs-surf2-top": rgbToHex(mixRgb({ r: 248, g: 250, b: 252 }, rgb, 0.06)),
    "--cs-surf2-bot": rgbToHex(mixRgb({ r: 226, g: 232, b: 240 }, rgb, 0.10)),
  };

  const baseDark = {
    "--cs-accent-raw": rgbToHex(darkAccentRgb),
    "--cs-accent-light": rgbToHex(mixRgb(darkAccentRgb, WHITE, 0.26)),
    "--cs-accent-deep": rgbToHex(mixRgb(darkAccentRgb, BLACK, 0.18)),
    "--cs-accent": rgbToHex(darkAccentRgb),
    "--cs-accent-strong": rgbToHex(strongDarkRgb),
    "--cs-accent-soft": rgba(darkAccentRgb, 0.22),
    "--cs-accent-mid": rgba(darkAccentRgb, 0.38),
    "--cs-accent-faint": rgba(darkAccentRgb, 0.12),
    "--cs-ink": "#F4F4F5",
    "--cs-ink-muted": "#A1A1AA",
    "--cs-surface": "#18181B",
    "--cs-surface-2": "#27272A",
    "--cs-surface-3": "#3F3F46",
    "--cs-shadow": "rgba(0, 0, 0, 0.48)",
    "--cs-white": "#FFFFFF",
    "--cs-surf-top": rgbToHex(mixRgb({ r: 46, g: 46, b: 56 }, darkAccentRgb, 0.06)),
    "--cs-surf-bot": rgbToHex(mixRgb({ r: 24, g: 24, b: 30 }, darkAccentRgb, 0.04)),
    "--cs-surf2-top": rgbToHex(mixRgb({ r: 54, g: 54, b: 66 }, darkAccentRgb, 0.10)),
    "--cs-surf2-bot": rgbToHex(mixRgb({ r: 34, g: 34, b: 42 }, darkAccentRgb, 0.08)),
  };

  if (variant === "layered") {
    return {
      light: {
        ...baseLight,
        "--cs-accent": `url(#${scope}-acc)`,
        "--cs-surface": `url(#${scope}-surf)`,
        "--cs-surface-2": `url(#${scope}-surf2)`,
        "--cs-surface-3": rgbToHex(mixRgb({ r: 196, g: 208, b: 224 }, rgb, 0.22)),
        "--cs-accent-soft": rgba(rgb, 0.18),
        "--cs-accent-mid": rgba(rgb, 0.36),
        "--cs-ink": rgba(mixRgb(SLATE_DARK, rgb, 0.28), 0.56),
        "--cs-ink-muted": rgba(mixRgb({ r: 71, g: 85, b: 105 }, rgb, 0.25), 0.55),
        "--cs-shadow": rgba(mixRgb(BLACK, rgb, 0.45), 0.16),
        "--cs-surf-top": "#FFFFFF",
        "--cs-surf-bot": rgbToHex(mixRgb({ r: 232, g: 238, b: 248 }, rgb, 0.10)),
        "--cs-surf2-top": rgbToHex(mixRgb({ r: 236, g: 242, b: 252 }, rgb, 0.16)),
        "--cs-surf2-bot": rgbToHex(mixRgb({ r: 214, g: 224, b: 240 }, rgb, 0.22)),
      },
      dark: {
        ...baseDark,
        "--cs-accent": `url(#${scope}-acc)`,
        "--cs-surface": `url(#${scope}-surf)`,
        "--cs-surface-2": `url(#${scope}-surf2)`,
        "--cs-surface-3": rgbToHex(mixRgb({ r: 78, g: 80, b: 98 }, darkAccentRgb, 0.18)),
        "--cs-ink": rgba(mixRgb(WHITE, darkAccentRgb, 0.18), 0.42),
        "--cs-ink-muted": rgba(mixRgb(WHITE, darkAccentRgb, 0.24), 0.36),
        "--cs-shadow": "rgba(0, 0, 0, 0.58)",
        "--cs-surf-top": rgbToHex(mixRgb({ r: 58, g: 60, b: 74 }, darkAccentRgb, 0.09)),
        "--cs-surf-bot": rgbToHex(mixRgb({ r: 26, g: 27, b: 36 }, darkAccentRgb, 0.06)),
        "--cs-surf2-top": rgbToHex(mixRgb({ r: 72, g: 74, b: 92 }, darkAccentRgb, 0.16)),
        "--cs-surf2-bot": rgbToHex(mixRgb({ r: 38, g: 40, b: 52 }, darkAccentRgb, 0.14)),
      },
    };
  }

  if (variant === "duotone") {
    return {
      light: {
        ...baseLight,
        "--cs-ink": rgbToHex(mixRgb(rgb, { r: 15, g: 23, b: 42 }, 0.36)),
        "--cs-ink-muted": rgba(rgb, 0.60),
        "--cs-surface": "#FFFFFF",
        "--cs-surface-2": rgbToHex(mixRgb(rgb, WHITE, 0.68)),
        "--cs-surface-3": rgbToHex(mixRgb(rgb, WHITE, 0.52)),
        "--cs-accent": rgbToHex(rgb),
        "--cs-accent-soft": rgbToHex(mixRgb(rgb, WHITE, 0.84)),
        "--cs-accent-mid": rgbToHex(mixRgb(rgb, WHITE, 0.46)),
        "--cs-shadow": rgba(rgb, 0.18),
      },
      dark: {
        ...baseDark,
        "--cs-ink": rgbToHex(mixRgb(darkAccentRgb, WHITE, 0.38)),
        "--cs-ink-muted": rgba(darkAccentRgb, 0.68),
        "--cs-surface": rgbToHex(mixRgb({ r: 20, g: 20, b: 28 }, darkAccentRgb, 0.16)),
        "--cs-surface-2": rgbToHex(mixRgb({ r: 24, g: 24, b: 34 }, darkAccentRgb, 0.40)),
        "--cs-surface-3": rgbToHex(mixRgb({ r: 30, g: 30, b: 44 }, darkAccentRgb, 0.56)),
        "--cs-accent": rgbToHex(darkAccentRgb),
        "--cs-accent-soft": rgba(darkAccentRgb, 0.22),
        "--cs-accent-mid": rgba(darkAccentRgb, 0.48),
        "--cs-shadow": "rgba(0, 0, 0, 0.50)",
      },
    };
  }

  if (variant === "glass") {
    return {
      light: {
        ...baseLight,
        "--cs-accent": `url(#${scope}-acc)`,
        "--cs-surface": `url(#${scope}-glass)`,
        "--cs-surface-2": rgba(rgb, 0.12),
        "--cs-surface-3": rgba(rgb, 0.22),
        "--cs-accent-soft": rgba(rgb, 0.16),
        "--cs-accent-mid": rgba(rgb, 0.34),
        "--cs-ink": rgba(mixRgb(rgb, { r: 15, g: 23, b: 42 }, 0.35), 0.78),
        "--cs-ink-muted": rgba(rgb, 0.50),
        "--cs-shadow": rgba(rgb, 0.16),
        "--cs-glass-top": "rgba(255, 255, 255, 0.86)",
        "--cs-glass-bot": rgba(mixRgb(WHITE, rgb, 0.18), 0.56),
      },
      dark: {
        ...baseDark,
        "--cs-accent": `url(#${scope}-acc)`,
        "--cs-surface": `url(#${scope}-glass)`,
        "--cs-surface-2": "rgba(255, 255, 255, 0.08)",
        "--cs-surface-3": "rgba(255, 255, 255, 0.18)",
        "--cs-accent-soft": rgba(darkAccentRgb, 0.24),
        "--cs-accent-mid": rgba(darkAccentRgb, 0.44),
        "--cs-ink": "rgba(255, 255, 255, 0.74)",
        "--cs-ink-muted": "rgba(255, 255, 255, 0.40)",
        "--cs-shadow": rgba(darkAccentRgb, 0.22),
        "--cs-glass-top": "rgba(255, 255, 255, 0.20)",
        "--cs-glass-bot": "rgba(255, 255, 255, 0.05)",
      },
    };
  }

  // "editorial" — refined architectural ink & accent
  return { light: baseLight, dark: baseDark };
}

function tokenDecl(map) {
  return Object.entries(map)
    .map(([k, v]) => `${k}:${v}`)
    .join(";");
}

function buildDefs(scope, variant) {
  const defs = [];

  if (variant === "layered") {
    defs.push(
      `<linearGradient id="${scope}-acc" gradientUnits="userSpaceOnUse" x1="40" y1="24" x2="200" y2="156">`,
      `<stop offset="0%" stop-color="var(--cs-accent-light)"/>`,
      `<stop offset="55%" stop-color="var(--cs-accent-raw)"/>`,
      `<stop offset="100%" stop-color="var(--cs-accent-deep)"/>`,
      `</linearGradient>`,
      `<linearGradient id="${scope}-surf" gradientUnits="userSpaceOnUse" x1="48" y1="28" x2="192" y2="152">`,
      `<stop offset="0%" stop-color="var(--cs-surf-top)"/>`,
      `<stop offset="100%" stop-color="var(--cs-surf-bot)"/>`,
      `</linearGradient>`,
      `<linearGradient id="${scope}-surf2" gradientUnits="userSpaceOnUse" x1="48" y1="28" x2="192" y2="152">`,
      `<stop offset="0%" stop-color="var(--cs-surf2-top)"/>`,
      `<stop offset="100%" stop-color="var(--cs-surf2-bot)"/>`,
      `</linearGradient>`,
      `<radialGradient id="${scope}-aura" cx="50%" cy="46%" r="52%">`,
      `<stop offset="0%" stop-color="var(--cs-accent-raw)" stop-opacity="0.26"/>`,
      `<stop offset="58%" stop-color="var(--cs-accent-raw)" stop-opacity="0.09"/>`,
      `<stop offset="100%" stop-color="var(--cs-accent-raw)" stop-opacity="0"/>`,
      `</radialGradient>`,
      `<filter id="${scope}-elev" x="-16%" y="-16%" width="132%" height="136%">`,
      `<feDropShadow dx="0" dy="2" stdDeviation="1.6" flood-color="var(--cs-shadow)" flood-opacity="0.9"/><feDropShadow dx="0" dy="8" stdDeviation="6.5" flood-color="var(--cs-shadow)" flood-opacity="0.85"/>`,
      `</filter>`
    );
  } else if (variant === "glass") {
    defs.push(
      `<linearGradient id="${scope}-acc" gradientUnits="userSpaceOnUse" x1="36" y1="20" x2="204" y2="160">`,
      `<stop offset="0%" stop-color="var(--cs-accent-light)"/>`,
      `<stop offset="100%" stop-color="var(--cs-accent-raw)"/>`,
      `</linearGradient>`,
      `<linearGradient id="${scope}-glass" gradientUnits="userSpaceOnUse" x1="44" y1="24" x2="196" y2="156">`,
      `<stop offset="0%" stop-color="var(--cs-glass-top)"/>`,
      `<stop offset="100%" stop-color="var(--cs-glass-bot)"/>`,
      `</linearGradient>`,
      `<radialGradient id="${scope}-aura" cx="50%" cy="48%" r="50%">`,
      `<stop offset="0%" stop-color="var(--cs-accent-raw)" stop-opacity="0.46"/>`,
      `<stop offset="55%" stop-color="var(--cs-accent-raw)" stop-opacity="0.14"/>`,
      `<stop offset="100%" stop-color="var(--cs-accent-raw)" stop-opacity="0"/>`,
      `</radialGradient>`,
      `<filter id="${scope}-glow" x="-18%" y="-18%" width="136%" height="136%">`,
      `<feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="var(--cs-accent-raw)" flood-opacity="0.28"/>`,
      `</filter>`
    );
  } else if (variant === "editorial") {
    defs.push(
      `<pattern id="${scope}-grid" width="12" height="12" patternUnits="userSpaceOnUse">`,
      `<circle cx="2" cy="2" r="1.05" fill="var(--cs-accent-raw)" opacity="0.24"/>`,
      `</pattern>`
    );
  }

  return defs.length ? `<defs>${defs.join("")}</defs>` : "";
}

function buildVariantCss(scope, variant) {
  if (variant === "layered") {
    return [
      `#${scope} .cs-fg{filter:url(#${scope}-elev)}`,
      `#${scope} .cs-fg [stroke-width="2"]{stroke-width:1.25}`,
      `#${scope} .cs-fg [stroke-width="2.2"]{stroke-width:1.4}`,
      `#${scope} .cs-backdrop{opacity:.68}`,
    ].join("");
  }
  if (variant === "duotone") {
    return [
      `#${scope} .cs-fg [stroke-width="2"]{stroke-width:1.35}`,
      `#${scope} .cs-fg [stroke-width="2.2"]{stroke-width:1.5}`,
      `#${scope} .cs-fg [stroke-width="1.8"]{stroke-width:1.25}`,
      `#${scope} .cs-backdrop{opacity:.95}`,
    ].join("");
  }
  if (variant === "glass") {
    return [
      `#${scope} .cs-fg{filter:url(#${scope}-glow)}`,
      `#${scope} .cs-fg [stroke-width="2"]{stroke-width:1.45}`,
      `#${scope} .cs-fg [stroke-width="2.2"]{stroke-width:1.6}`,
      `#${scope} .cs-backdrop{opacity:.42}`,
    ].join("");
  }
  // editorial
  return [
    `#${scope} .cs-fg [stroke-width="2"]{stroke-width:1.65}`,
    `#${scope} .cs-fg [stroke-width="2.2"]{stroke-width:1.8}`,
    `#${scope} .cs-backdrop path,#${scope} .cs-backdrop rect,#${scope} .cs-backdrop circle{stroke:var(--cs-accent-mid);stroke-width:1;stroke-dasharray:3 3}`,
  ].join("");
}

function buildBackdropExtras(scope, variant) {
  if (variant === "layered") {
    return `<ellipse class="cs-aura" cx="120" cy="88" rx="92" ry="70" fill="url(#${scope}-aura)"/>`;
  }
  if (variant === "glass") {
    return `<ellipse class="cs-aura" cx="120" cy="88" rx="88" ry="68" fill="url(#${scope}-aura)"/><circle cx="156" cy="58" r="28" fill="var(--cs-accent-soft)"/>`;
  }
  if (variant === "editorial") {
    return `<rect x="34" y="24" width="172" height="132" rx="18" fill="url(#${scope}-grid)"/>`;
  }
  return "";
}

/**
 * Split inner markup so backdrop + ground shadow stay un-filtered while foreground gets .cs-fg.
 */
function wrapForeground(inner) {
  const shadowRegex = new RegExp('<ellipse[^>]*fill="var\\(--cs-shadow\\)"[^>]*/>');
  const match = inner.match(shadowRegex);
  if (!match || match.index === undefined) {
    return `<g class="cs-fg">${inner}</g>`;
  }
  const splitAt = match.index + match[0].length;
  const bgPart = inner.slice(0, splitAt);
  const fgPart = inner.slice(splitAt);
  return `${bgPart}<g class="cs-fg">${fgPart}</g>`;
}

function buildMotionCss(scope, trigger) {
  if (trigger === "none") return "";

  const isHover = trigger === "hover";
  const playRule = isHover
    ? `#${scope} .cs-anim{animation-play-state:paused}#${scope}:hover .cs-anim,#${scope}:focus-visible .cs-anim,#${scope}.cs-active .cs-anim{animation-play-state:running}`
    : `#${scope} .cs-anim{animation-play-state:running}`;

  return [
    `#${scope} .cs-anim{transform-box:fill-box;transform-origin:center}`,
    `#${scope} .cs-origin-bottom{transform-origin:center bottom}`,
    `#${scope} .cs-float{animation:${scope}-float 3.2s ease-in-out infinite}`,
    `#${scope} .cs-float-slow{animation:${scope}-float 4.2s ease-in-out infinite;animation-delay:-1.1s}`,
    `#${scope} .cs-bob{animation:${scope}-bob 2.8s ease-in-out infinite}`,
    `#${scope} .cs-pulse{animation:${scope}-pulse 2.4s ease-in-out infinite}`,
    `#${scope} .cs-tilt{animation:${scope}-tilt 3.0s ease-in-out infinite}`,
    `#${scope} .cs-spin-slow{animation:${scope}-spin 12s linear infinite}`,
    `#${scope} .cs-scan{animation:${scope}-scan 2.8s ease-in-out infinite}`,
    `#${scope} .cs-pop{animation:${scope}-pop 2.2s ease-in-out infinite}`,
    `#${scope} .cs-wave{animation:${scope}-wave 2.4s ease-in-out infinite}`,
    `#${scope} .cs-rise{animation:${scope}-rise 2.4s ease-in-out infinite}`,
    `#${scope} .cs-blink{animation:${scope}-blink 1.5s ease-in-out infinite}`,
    `#${scope} .cs-dash{animation:${scope}-dash 2.2s linear infinite}`,
    playRule,
    `@keyframes ${scope}-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`,
    `@keyframes ${scope}-bob{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-3px) rotate(2.5deg)}}`,
    `@keyframes ${scope}-pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.07);opacity:.86}}`,
    `@keyframes ${scope}-tilt{0%,100%{transform:rotate(-3.5deg)}50%{transform:rotate(3.5deg)}}`,
    `@keyframes ${scope}-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`,
    `@keyframes ${scope}-scan{0%,100%{transform:translateX(-5px)}50%{transform:translateX(5px)}}`,
    `@keyframes ${scope}-pop{0%,100%{transform:scale(1)}45%{transform:scale(1.09)}70%{transform:scale(.97)}}`,
    `@keyframes ${scope}-wave{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(6deg)}}`,
    `@keyframes ${scope}-rise{0%,100%{transform:translateY(2px)}50%{transform:translateY(-4px)}}`,
    `@keyframes ${scope}-blink{0%,100%{opacity:1}50%{opacity:.22}}`,
    `@keyframes ${scope}-dash{from{stroke-dashoffset:24}to{stroke-dashoffset:0}}`,
    `@media (prefers-reduced-motion:reduce){#${scope} .cs-anim{animation:none!important}}`,
  ].join("");
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Render a spot illustration descriptor into a standalone multi-style SVG string.
 *
 * @param {object} spot - Spot descriptor with id, name, description, render(ctx) or svg
 * @param {object} [options]
 * @param {string} [options.accent="#6366F1"] - Single brand accent hex
 * @param {"light"|"dark"|"auto"} [options.theme="auto"] - Color theme
 * @param {"layered"|"duotone"|"glass"|"editorial"} [options.variant="layered"] - Visual style variant
 * @param {"layered"|"duotone"|"glass"|"editorial"} [options.style] - Alias for variant
 * @param {"hover"|"always"|"auto"|"none"} [options.trigger="hover"] - Animation trigger
 * @param {number|string} [options.width=240] - SVG width attribute
 * @param {number|string} [options.height=180] - SVG height attribute
 * @param {string} [options.className=""] - Optional CSS class on root <svg>
 * @param {string} [options.scopeId] - Optional deterministic scope ID
 * @param {boolean} [options.active=false] - Force active animation state
 * @returns {string}
 */
export function renderSpot(spot, options = {}) {
  const {
    accent = "#6366F1",
    theme = "auto",
    variant: variantOpt,
    style: styleOpt,
    trigger = "hover",
    width = WIDTH,
    height = HEIGHT,
    className = "",
    scopeId,
    active = false,
  } = options;

  const variant = normalizeVariant(variantOpt ?? styleOpt ?? "layered");
  const safeId = String(spot.id || "spot").replace(/[^a-zA-Z0-9_-]/g, "");
  const accentSlug = String(accent || "6366f1").replace(/[^a-zA-Z0-9]/g, "").toLowerCase().slice(0, 6);
  const scope = scopeId || `cs-${safeId}-${variant}-${theme}-${accentSlug}`;
  const tokens = deriveTokens(accent, variant, scope);

  let themeCss = "";
  if (theme === "light") {
    themeCss = `#${scope}{${tokenDecl(tokens.light)}}`;
  } else if (theme === "dark") {
    themeCss = `#${scope}{${tokenDecl(tokens.dark)}}`;
  } else {
    themeCss = [
      `#${scope}{${tokenDecl(tokens.light)}}`,
      `@media (prefers-color-scheme:dark){#${scope}{${tokenDecl(tokens.dark)}}}`,
      `:is(.dark,[data-theme="dark"]) #${scope}{${tokenDecl(tokens.dark)}}`,
      `:is(.light,[data-theme="light"]) #${scope}{${tokenDecl(tokens.light)}}`,
    ].join("");
  }

  const baseCss = `#${scope}{display:block;overflow:visible}#${scope} .cs-stroke{stroke:var(--cs-ink);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#${scope} .cs-detail{stroke:var(--cs-ink);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}#${scope} .cs-muted{stroke:var(--cs-ink-muted);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}`;
  const variantCss = buildVariantCss(scope, variant);
  const motionCss = buildMotionCss(scope, trigger);
  const defs = buildDefs(scope, variant);
  const bgExtras = buildBackdropExtras(scope, variant);

  const rawInner = typeof spot.render === "function" ? spot.render({ scope, accent, theme, variant }) : String(spot.svg || "");
  const inner = wrapForeground(rawInner);

  const classes = ["craft-spot", `cs-style-${variant}`, active ? "cs-active" : "", className].filter(Boolean).join(" ");
  const titleText = escapeXml(spot.name || spot.id);
  const descText = escapeXml(spot.description || "");

  return [
    `<svg id="${scope}" class="${classes}" xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" width="${width}" height="${height}" fill="none" role="img" aria-label="${titleText}" data-spot="${safeId}" data-theme="${theme}" data-variant="${variant}">`,
    `<title>${titleText}</title>`,
    descText ? `<desc>${descText}</desc>` : "",
    defs,
    `<style>${baseCss}${themeCss}${variantCss}${motionCss}</style>`,
    bgExtras,
    inner,
    `</svg>`,
  ].join("");
}

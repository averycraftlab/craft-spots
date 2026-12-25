/**
 * craft-spots — Deterministic Multi-Style SVG Rendering & Motion Engine (v0.3.0)
 * 6 Switchable SVG-Native Big-Tech Styles:
 *   1. "saas-lofi-duotone" (default) — Atlassian / B2B low-fi UI duotone
 *   2. "notion-ink"                  — Notion / Dropbox monochrome editorial ink
 *   3. "linear-micro-ui"             — Linear / Vercel / Raycast dark micro-UI
 *   4. "isometric-vector"            — Stripe / Overflow flat architectural vector
 *   5. "anthropic-warm"              — Anthropic warm editorial flat
 *   6. "monochrome-glass"            — Apple VisionOS / macOS smoked monochrome glass
 *
 * ViewBox: 0 0 240 180 | Safe Zone: x 24..216, y 16..164
 */

export const PALETTES = {
  blue:       { name: "Blue",       hex: "#2563EB" },
  indigo:     { name: "Indigo",     hex: "#6366F1" },
  terracotta: { name: "Terracotta", hex: "#D97757" },
  emerald:    { name: "Emerald",    hex: "#10B981" },
  amber:      { name: "Amber",      hex: "#F59E0B" },
  rose:       { name: "Rose",       hex: "#F43F5E" },
  cyan:       { name: "Cyan",       hex: "#06B6D4" },
  violet:     { name: "Violet",     hex: "#8B5CF6" },
  slate:      { name: "Slate",      hex: "#475569" },
};

export const DEFAULT_VARIANT = "saas-lofi-duotone";

export const STYLES = [
  {
    id: "saas-lofi-duotone",
    name: "SaaS Lo-Fi Duotone",
    nameZh: "现代低保真双色",
    surface: "light",
    bgLight: "#FFFFFF",
    bgDark: "#0F172A",
    ref: "Atlassian · B2B SaaS",
    description: "Clean micro-UI skeletons with calm neutral slate borders (#CBD5E1) and brand color strictly reserved for focal badges.",
  },
  {
    id: "notion-ink",
    name: "Notion Ink",
    nameZh: "极简单色钢笔",
    surface: "light",
    bgLight: "#FDFCFA",
    bgDark: "#141413",
    ref: "Notion · Dropbox Editorial",
    description: "Warm archival paper (#FDFCFA), confident 1.8px black ink lines, crisp directional solid shadow, and restrained light-gray fills.",
  },
  {
    id: "linear-micro-ui",
    name: "Linear Micro-UI",
    nameZh: "精密暗色微 UI",
    surface: "dark",
    bgLight: "#0A0B10",
    bgDark: "#0A0B10",
    ref: "Linear · Vercel · Raycast",
    description: "Deep obsidian dark surface (#0A0B10), lifted dark cards with crisp 1px specular borders and restrained single-point accent glow.",
  },
  {
    id: "isometric-vector",
    name: "Isometric Vector",
    nameZh: "建筑感等距矢量",
    surface: "light",
    bgLight: "#F8FAFC",
    bgDark: "#0F172A",
    ref: "Stripe · Overflow · Tech Docs",
    description: "Architectural flat 3-step lit planes (#FFFFFF / #EDF2F7 / #CBD5E1), uniform 1.65px slate ink, subtle 30° grid, zero muddy blur.",
  },
  {
    id: "anthropic-warm",
    name: "Anthropic Warm",
    nameZh: "暖纸人文编辑",
    surface: "light",
    bgLight: "#FAF8F5",
    bgDark: "#1C1917",
    ref: "Anthropic · Claude Editorial",
    description: "Warm parchment (#FAF8F5), sand editorial backdrop, espresso charcoal ink (#1F1D1A), and warm terracotta accent focus.",
  },
  {
    id: "monochrome-glass",
    name: "Monochrome Glass",
    nameZh: "克制单色磨砂玻璃",
    surface: "dark",
    bgLight: "#0E1016",
    bgDark: "#0E1016",
    ref: "Apple VisionOS · macOS",
    description: "Smoked neutral obsidian with soft radial backlight, translucent silver-frosted gradients, crisp 1px white chamfer rim, zero neon clutter.",
  },
];

export const STYLE_MAP = new Map(STYLES.map((s) => [s.id, s]));
export const VALID_STYLES = new Set(STYLES.map((s) => s.id));
export const VIEWBOX = "0 0 240 180";
export const WIDTH = 240;
export const HEIGHT = 180;

export function getStyleMeta(variantOrStyle) {
  return STYLE_MAP.get(normalizeVariant(variantOrStyle)) || STYLES[0];
}

export function normalizeVariant(variantOrStyle) {
  const v = String(variantOrStyle || DEFAULT_VARIANT).toLowerCase().trim();
  return VALID_STYLES.has(v) ? v : DEFAULT_VARIANT;
}

export function parseHex(hex) {
  const clean = String(hex || "#2563EB").trim().replace(/^#/, "");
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
  return { r: 37, g: 99, b: 235 };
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
const TERRACOTTA = { r: 217, g: 119, b: 87 }; // #D97757

/**
 * Derive crisp light and dark CSS custom properties for a given accent + style variant.
 */
export function deriveTokens(accentHex = "#2563EB", variantInput = DEFAULT_VARIANT, scope = "cs") {
  const variant = normalizeVariant(variantInput);
  const rgb = parseHex(accentHex);
  const lum = relativeLuminance(rgb);

  const darkAccentRgb =
    lum < 0.14 ? mixRgb(rgb, WHITE, 0.34) : mixRgb(rgb, WHITE, 0.14);
  const strongLightRgb = mixRgb(rgb, BLACK, 0.2);
  const strongDarkRgb = mixRgb(darkAccentRgb, WHITE, 0.2);

  const baseLight = {
    "--cs-accent-raw": rgbToHex(rgb),
    "--cs-accent-light": rgbToHex(mixRgb(rgb, WHITE, 0.3)),
    "--cs-accent-deep": rgbToHex(mixRgb(rgb, BLACK, 0.18)),
    "--cs-accent": rgbToHex(rgb),
    "--cs-accent-strong": rgbToHex(strongLightRgb),
    "--cs-accent-soft": rgba(rgb, 0.12),
    "--cs-accent-mid": rgba(rgb, 0.26),
    "--cs-accent-faint": rgba(rgb, 0.06),
    "--cs-ink": "#18181B",
    "--cs-ink-muted": "#71717A",
    "--cs-surface": "#FFFFFF",
    "--cs-surface-2": "#F4F4F5",
    "--cs-surface-3": "#E4E4E7",
    "--cs-white": "#FFFFFF",
    "--cs-shadow": "rgba(15, 23, 42, 0.09)",
  };

  const baseDark = {
    "--cs-accent-raw": rgbToHex(darkAccentRgb),
    "--cs-accent-light": rgbToHex(mixRgb(darkAccentRgb, WHITE, 0.28)),
    "--cs-accent-deep": rgbToHex(mixRgb(darkAccentRgb, BLACK, 0.26)),
    "--cs-accent": rgbToHex(darkAccentRgb),
    "--cs-accent-strong": rgbToHex(strongDarkRgb),
    "--cs-accent-soft": rgba(darkAccentRgb, 0.18),
    "--cs-accent-mid": rgba(darkAccentRgb, 0.34),
    "--cs-accent-faint": rgba(darkAccentRgb, 0.09),
    "--cs-ink": "#F4F4F5",
    "--cs-ink-muted": "#A1A1AA",
    "--cs-surface": "#18181B",
    "--cs-surface-2": "#27272A",
    "--cs-surface-3": "#3F3F46",
    "--cs-white": "#FFFFFF",
    "--cs-shadow": "rgba(0, 0, 0, 0.48)",
  };

  // -------------------------------------------------------------------------
  // 1. saas-lofi-duotone — Atlassian / B2B SaaS
  // Calm neutral slate borders (#94A3B8/#CBD5E1) + soft card drop shadow;
  // brand color strictly reserved for focal badges & primary accents.
  // -------------------------------------------------------------------------
  if (variant === "saas-lofi-duotone") {
    return {
      light: {
        ...baseLight,
        "--cs-ink": "#64748B",
        "--cs-ink-muted": "#94A3B8",
        "--cs-surface": "#FFFFFF",
        "--cs-surface-2": "#F1F5F9",
        "--cs-surface-3": "#CBD5E1",
        "--cs-accent": rgbToHex(rgb),
        "--cs-accent-soft": rgba(rgb, 0.10),
        "--cs-accent-mid": rgba(rgb, 0.24),
        "--cs-accent-faint": rgba(rgb, 0.05),
        "--cs-shadow": "rgba(15, 23, 42, 0.07)",
      },
      dark: {
        ...baseDark,
        "--cs-ink": "#94A3B8",
        "--cs-ink-muted": "#64748B",
        "--cs-surface": "#1E293B",
        "--cs-surface-2": "#162032",
        "--cs-surface-3": "#334155",
        "--cs-accent": rgbToHex(darkAccentRgb),
        "--cs-accent-soft": rgba(darkAccentRgb, 0.16),
        "--cs-accent-mid": rgba(darkAccentRgb, 0.34),
        "--cs-accent-faint": rgba(darkAccentRgb, 0.08),
        "--cs-shadow": "rgba(2, 6, 23, 0.55)",
      },
    };
  }

  // -------------------------------------------------------------------------
  // 2. notion-ink — Notion / Dropbox Editorial Monochrome Ink
  // Warm archival paper #FDFCFA, confident 1.8px #18181B black ink,
  // crisp solid-black cast shadow, restrained warm-gray fills.
  // -------------------------------------------------------------------------
  if (variant === "notion-ink") {
    return {
      light: {
        ...baseLight,
        "--cs-ink": "#18181B",
        "--cs-ink-muted": "#52525B",
        "--cs-surface": "#FDFCFA",
        "--cs-surface-2": "#ECEAE4",
        "--cs-surface-3": "#D4D0C8",
        "--cs-accent": "#18181B",
        "--cs-accent-raw": "#18181B",
        "--cs-accent-strong": "#09090B",
        "--cs-accent-soft": "#F2F0EB",
        "--cs-accent-mid": "#D6D3CB",
        "--cs-accent-faint": "#F7F5F0",
        "--cs-white": "#FDFCFA",
        "--cs-shadow": "#18181B",
      },
      dark: {
        ...baseDark,
        "--cs-ink": "#F5F4F0",
        "--cs-ink-muted": "#A8A69E",
        "--cs-surface": "#1C1B19",
        "--cs-surface-2": "#282724",
        "--cs-surface-3": "#3D3B36",
        "--cs-accent": "#F5F4F0",
        "--cs-accent-raw": "#F5F4F0",
        "--cs-accent-strong": "#FFFFFF",
        "--cs-accent-soft": "rgba(245, 244, 240, 0.08)",
        "--cs-accent-mid": "rgba(245, 244, 240, 0.22)",
        "--cs-accent-faint": "rgba(245, 244, 240, 0.04)",
        "--cs-white": "#141413",
        "--cs-shadow": "#050505",
      },
    };
  }

  // -------------------------------------------------------------------------
  // 3. linear-micro-ui — Linear / Vercel / Raycast Precision Dark Micro-UI
  // Lifted dark slate cards, crisp 1px silver-white highlight borders,
  // restrained single-point accent glow. Native dark-surface style.
  // -------------------------------------------------------------------------
  if (variant === "linear-micro-ui") {
    const linAccent = lum < 0.16 ? mixRgb(rgb, WHITE, 0.28) : rgb;
    const linLight = mixRgb(linAccent, WHITE, 0.26);
    const linDeep = mixRgb(linAccent, BLACK, 0.22);
    const linearDarkTokens = {
      ...baseDark,
      "--cs-accent-raw": rgbToHex(linAccent),
      "--cs-accent-light": rgbToHex(linLight),
      "--cs-accent-deep": rgbToHex(linDeep),
      "--cs-accent": `url(#${scope}-lin-acc)`,
      "--cs-accent-strong": rgbToHex(linLight),
      "--cs-accent-soft": rgba(linAccent, 0.16),
      "--cs-accent-mid": rgba(linAccent, 0.34),
      "--cs-accent-faint": rgba(linAccent, 0.08),
      "--cs-ink": "rgba(226, 232, 240, 0.80)",
      "--cs-ink-muted": "rgba(148, 163, 184, 0.58)",
      "--cs-surface": `url(#${scope}-lin-surf)`,
      "--cs-surface-2": "#1A1E30",
      "--cs-surface-3": "#3B4260",
      "--cs-surf-top": "#2A3048",
      "--cs-surf-bot": "#1B2033",
      "--cs-white": "#FFFFFF",
      "--cs-shadow": "rgba(0, 0, 0, 0.62)",
    };
    return {
      // Dark-surface schematic keeps crisp high-contrast dark cards even on light containers
      light: {
        ...linearDarkTokens,
        "--cs-ink": "#3B425E",
        "--cs-ink-muted": "#64748B",
        "--cs-shadow": "rgba(10, 11, 16, 0.22)",
      },
      dark: linearDarkTokens,
    };
  }

  // -------------------------------------------------------------------------
  // 4. isometric-vector — Stripe / Overflow Crisp Flat Architectural Vector
  // Standard 3-step flat face shading (#FFFFFF / #EDF2F7 / #CBD5E1),
  // uniform 1.65px deep slate ink, sharp flat directional shadow, zero blur.
  // -------------------------------------------------------------------------
  if (variant === "isometric-vector") {
    return {
      light: {
        ...baseLight,
        "--cs-ink": "#0F172A",
        "--cs-ink-muted": "#64748B",
        "--cs-surface": "#FFFFFF",
        "--cs-surface-2": "#EDF2F7",
        "--cs-surface-3": "#CBD5E1",
        "--cs-accent": rgbToHex(rgb),
        "--cs-accent-soft": rgba(rgb, 0.13),
        "--cs-accent-mid": rgba(rgb, 0.28),
        "--cs-accent-faint": rgba(rgb, 0.06),
        "--cs-shadow": "#94A3B8",
      },
      dark: {
        ...baseDark,
        "--cs-ink": "#E2E8F0",
        "--cs-ink-muted": "#94A3B8",
        "--cs-surface": "#1E293B",
        "--cs-surface-2": "#162032",
        "--cs-surface-3": "#334155",
        "--cs-accent": rgbToHex(darkAccentRgb),
        "--cs-accent-soft": rgba(darkAccentRgb, 0.18),
        "--cs-accent-mid": rgba(darkAccentRgb, 0.36),
        "--cs-accent-faint": rgba(darkAccentRgb, 0.09),
        "--cs-shadow": "#020617",
      },
    };
  }

  // -------------------------------------------------------------------------
  // 5. anthropic-warm — Anthropic / Claude Warm Minimalist Editorial Flat
  // Warm parchment #FAF8F5, sand backdrop, espresso charcoal ink #1F1D1A,
  // warm terracotta-harmonized focal accent.
  // -------------------------------------------------------------------------
  if (variant === "anthropic-warm") {
    const isDefaultBlue = accentHex.toLowerCase() === "#2563eb" || accentHex.toLowerCase() === "#6366f1";
    const warmAccent = isDefaultBlue ? TERRACOTTA : mixRgb(rgb, TERRACOTTA, 0.22);
    const warmDarkAccent = mixRgb(warmAccent, WHITE, 0.16);
    return {
      light: {
        ...baseLight,
        "--cs-accent-raw": rgbToHex(warmAccent),
        "--cs-accent": rgbToHex(warmAccent),
        "--cs-accent-strong": rgbToHex(mixRgb(warmAccent, BLACK, 0.18)),
        "--cs-accent-soft": "#EAE3D5",
        "--cs-accent-mid": rgba(warmAccent, 0.32),
        "--cs-accent-faint": "#F2EDE3",
        "--cs-ink": "#1F1D1A",
        "--cs-ink-muted": "#78716C",
        "--cs-surface": "#FFFDF9",
        "--cs-surface-2": "#EFE9DF",
        "--cs-surface-3": "#D6CEC0",
        "--cs-white": "#FFFDF9",
        "--cs-shadow": "rgba(31, 29, 26, 0.10)",
      },
      dark: {
        ...baseDark,
        "--cs-accent-raw": rgbToHex(warmDarkAccent),
        "--cs-accent": rgbToHex(warmDarkAccent),
        "--cs-accent-strong": rgbToHex(mixRgb(warmDarkAccent, WHITE, 0.2)),
        "--cs-accent-soft": "rgba(214, 198, 175, 0.12)",
        "--cs-accent-mid": rgba(warmDarkAccent, 0.34),
        "--cs-accent-faint": "rgba(214, 198, 175, 0.06)",
        "--cs-ink": "#F5F0E8",
        "--cs-ink-muted": "#A8A29E",
        "--cs-surface": "#292524",
        "--cs-surface-2": "#211E1C",
        "--cs-surface-3": "#44403C",
        "--cs-white": "#1C1917",
        "--cs-shadow": "rgba(0, 0, 0, 0.52)",
      },
    };
  }

  // -------------------------------------------------------------------------
  // 6. monochrome-glass — Apple VisionOS / macOS Smoked Monochrome Frosted Glass
  // Pure neutral silver-gray frosted gradients, crisp 1px white chamfer rim,
  // soft neutral radial backlight, zero neon clutter.
  // -------------------------------------------------------------------------
  return {
    light: {
      ...baseLight,
      "--cs-accent": `url(#${scope}-mg-acc-l)`,
      "--cs-accent-raw": "#334155",
      "--cs-accent-soft": "rgba(15, 23, 42, 0.06)",
      "--cs-accent-mid": "rgba(15, 23, 42, 0.18)",
      "--cs-accent-faint": "rgba(15, 23, 42, 0.03)",
      "--cs-ink": "rgba(30, 41, 59, 0.62)",
      "--cs-ink-muted": "rgba(71, 85, 105, 0.45)",
      "--cs-surface": `url(#${scope}-mg-fill-l)`,
      "--cs-surface-2": "rgba(15, 23, 42, 0.08)",
      "--cs-surface-3": "rgba(15, 23, 42, 0.18)",
      "--cs-white": "#FFFFFF",
      "--cs-shadow": "rgba(15, 23, 42, 0.14)",
    },
    dark: {
      ...baseDark,
      "--cs-accent": `url(#${scope}-mg-acc)`,
      "--cs-accent-raw": "#F8FAFC",
      "--cs-accent-soft": "rgba(255, 255, 255, 0.06)",
      "--cs-accent-mid": "rgba(255, 255, 255, 0.22)",
      "--cs-accent-faint": "rgba(255, 255, 255, 0.03)",
      "--cs-ink": `url(#${scope}-mg-rim)`,
      "--cs-ink-muted": "rgba(255, 255, 255, 0.34)",
      "--cs-surface": `url(#${scope}-mg-fill)`,
      "--cs-surface-2": "rgba(255, 255, 255, 0.08)",
      "--cs-surface-3": "rgba(255, 255, 255, 0.20)",
      "--cs-white": "#0E1016",
      "--cs-shadow": "rgba(0, 0, 0, 0.56)",
    },
  };
}

function tokenDecl(map) {
  return Object.entries(map)
    .map(([k, v]) => `${k}:${v}`)
    .join(";");
}

function buildDefs(scope, variant) {
  const defs = [];

  if (variant === "saas-lofi-duotone") {
    defs.push(
      `<filter id="${scope}-saas-elev" x="-14%" y="-14%" width="128%" height="134%">`,
      `<feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#0F172A" flood-opacity="0.07"/>`,
      `</filter>`
    );
  } else if (variant === "linear-micro-ui") {
    defs.push(
      `<linearGradient id="${scope}-lin-acc" gradientUnits="userSpaceOnUse" x1="40" y1="24" x2="200" y2="156">`,
      `<stop offset="0%" stop-color="var(--cs-accent-light)"/>`,
      `<stop offset="100%" stop-color="var(--cs-accent-deep)"/>`,
      `</linearGradient>`,
      `<linearGradient id="${scope}-lin-surf" gradientUnits="userSpaceOnUse" x1="44" y1="24" x2="196" y2="156">`,
      `<stop offset="0%" stop-color="var(--cs-surf-top)"/>`,
      `<stop offset="100%" stop-color="var(--cs-surf-bot)"/>`,
      `</linearGradient>`,
      `<radialGradient id="${scope}-lin-glow" cx="50%" cy="48%" r="48%">`,
      `<stop offset="0%" stop-color="var(--cs-accent-raw)" stop-opacity="0.42"/>`,
      `<stop offset="48%" stop-color="var(--cs-accent-raw)" stop-opacity="0.14"/>`,
      `<stop offset="100%" stop-color="var(--cs-accent-raw)" stop-opacity="0"/>`,
      `</radialGradient>`,
      `<pattern id="${scope}-lin-grid" width="20" height="20" patternUnits="userSpaceOnUse">`,
      `<path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.075)" stroke-width="0.75"/>`,
      `</pattern>`,
      `<filter id="${scope}-lin-elev" x="-16%" y="-16%" width="132%" height="136%">`,
      `<feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#000000" flood-opacity="0.45"/>`,
      `</filter>`
    );
  } else if (variant === "isometric-vector") {
    defs.push(
      `<pattern id="${scope}-iso-grid" width="24" height="14" patternUnits="userSpaceOnUse">`,
      `<path d="M0 7L12 0L24 7L12 14Z" fill="none" stroke="var(--cs-ink)" stroke-width="0.55" opacity="0.13"/>`,
      `</pattern>`,
      `<filter id="${scope}-iso-shadow" x="-12%" y="-12%" width="128%" height="128%">`,
      `<feDropShadow dx="3.5" dy="3.5" stdDeviation="0" flood-color="var(--cs-shadow)" flood-opacity="0.85"/>`,
      `</filter>`
    );
  } else if (variant === "monochrome-glass") {
    defs.push(
      `<radialGradient id="${scope}-mg-aura" cx="50%" cy="48%" r="48%">`,
      `<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.14"/>`,
      `<stop offset="65%" stop-color="#FFFFFF" stop-opacity="0.04"/>`,
      `<stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>`,
      `</radialGradient>`,
      `<linearGradient id="${scope}-mg-fill" gradientUnits="userSpaceOnUse" x1="40" y1="24" x2="200" y2="156">`,
      `<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.25"/>`,
      `<stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.10"/>`,
      `<stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.15"/>`,
      `</linearGradient>`,
      `<linearGradient id="${scope}-mg-rim" gradientUnits="userSpaceOnUse" x1="40" y1="24" x2="200" y2="156">`,
      `<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.82"/>`,
      `<stop offset="42%" stop-color="#FFFFFF" stop-opacity="0.30"/>`,
      `<stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.14"/>`,
      `</linearGradient>`,
      `<linearGradient id="${scope}-mg-acc" gradientUnits="userSpaceOnUse" x1="40" y1="24" x2="200" y2="156">`,
      `<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.94"/>`,
      `<stop offset="100%" stop-color="#CBD5E1" stop-opacity="0.72"/>`,
      `</linearGradient>`,
      `<linearGradient id="${scope}-mg-fill-l" gradientUnits="userSpaceOnUse" x1="40" y1="24" x2="200" y2="156">`,
      `<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/>`,
      `<stop offset="55%" stop-color="#E2E8F0" stop-opacity="0.62"/>`,
      `<stop offset="100%" stop-color="#CBD5E1" stop-opacity="0.48"/>`,
      `</linearGradient>`,
      `<linearGradient id="${scope}-mg-acc-l" gradientUnits="userSpaceOnUse" x1="40" y1="24" x2="200" y2="156">`,
      `<stop offset="0%" stop-color="#475569"/>`,
      `<stop offset="100%" stop-color="#1E293B"/>`,
      `</linearGradient>`,
      `<filter id="${scope}-mg-elev" x="-16%" y="-16%" width="132%" height="136%">`,
      `<feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#000000" flood-opacity="0.36"/>`,
      `</filter>`
    );
  }

  return defs.length ? `<defs>${defs.join("")}</defs>` : "";
}

function buildVariantCss(scope, variant) {
  if (variant === "saas-lofi-duotone") {
    return [
      `#${scope} .cs-fg{filter:url(#${scope}-saas-elev)}`,
      `#${scope} .cs-fg [stroke-width="2"]{stroke-width:1.4}`,
      `#${scope} .cs-fg [stroke-width="2.2"]{stroke-width:1.55}`,
      `#${scope} .cs-fg [stroke-width="1.8"]{stroke-width:1.3}`,
      `#${scope} .cs-backdrop{opacity:.95}`,
    ].join("");
  }
  if (variant === "notion-ink") {
    return [
      `#${scope} .cs-fg [stroke-width="2"]{stroke-width:1.85}`,
      `#${scope} .cs-fg [stroke-width="2.2"]{stroke-width:2.0}`,
      `#${scope} .cs-backdrop{opacity:.62}`,
    ].join("");
  }
  if (variant === "linear-micro-ui") {
    return [
      `#${scope} .cs-fg{filter:url(#${scope}-lin-elev)}`,
      `#${scope} .cs-fg [stroke-width="2"]{stroke-width:1.35}`,
      `#${scope} .cs-fg [stroke-width="2.2"]{stroke-width:1.25}`,
      `#${scope} .cs-fg [stroke-width="1.8"]{stroke-width:1.1}`,
      `#${scope} .cs-fg [stroke-width="1.5"]{stroke-width:1.0}`,
      `#${scope} .cs-backdrop{opacity:.24}`,
    ].join("");
  }
  if (variant === "isometric-vector") {
    return [
      `#${scope} .cs-fg{filter:url(#${scope}-iso-shadow)}`,
      `#${scope} .cs-fg [stroke-width="2"]{stroke-width:1.65}`,
      `#${scope} .cs-fg [stroke-width="2.2"]{stroke-width:1.75}`,
      `#${scope} .cs-backdrop{opacity:.52}`,
    ].join("");
  }
  if (variant === "anthropic-warm") {
    return [
      `#${scope} .cs-fg [stroke-width="2"]{stroke-width:1.75}`,
      `#${scope} .cs-fg [stroke-width="2.2"]{stroke-width:1.85}`,
      `#${scope} .cs-backdrop{opacity:.90}`,
    ].join("");
  }
  // monochrome-glass
  return [
    `#${scope} .cs-fg{filter:url(#${scope}-mg-elev)}`,
    `#${scope} .cs-fg [stroke-width="2"]{stroke-width:1.15}`,
    `#${scope} .cs-fg [stroke-width="2.2"]{stroke-width:1.25}`,
    `#${scope} .cs-fg [stroke-width="1.8"]{stroke-width:1.05}`,
    `#${scope} .cs-backdrop{opacity:.38}`,
  ].join("");
}

function buildBackdropExtras(scope, variant) {
  if (variant === "notion-ink") {
    return `<line class="cs-env" x1="42" y1="154" x2="198" y2="154" stroke="var(--cs-ink)" stroke-width="1.2" stroke-linecap="round" opacity="0.18"/>`;
  }
  if (variant === "linear-micro-ui") {
    return [
      `<rect class="cs-env" x="18" y="12" width="204" height="156" rx="14" fill="url(#${scope}-lin-grid)"/>`,
      `<ellipse class="cs-env" cx="120" cy="88" rx="84" ry="64" fill="url(#${scope}-lin-glow)"/>`,
    ].join("");
  }
  if (variant === "isometric-vector") {
    return `<rect class="cs-env" x="24" y="16" width="192" height="148" rx="14" fill="url(#${scope}-iso-grid)"/>`;
  }
  if (variant === "monochrome-glass") {
    return [
      `<ellipse class="cs-env" cx="120" cy="88" rx="84" ry="66" fill="url(#${scope}-mg-aura)"/>`,
      `<circle class="cs-env" cx="120" cy="90" r="64" fill="none" stroke="var(--cs-ink-muted)" stroke-width="0.7" opacity="0.35"/>`,
    ].join("");
  }
  return "";
}

function wrapForeground(inner) {
  const m = inner.match(/^<g class="cs-backdrop">[\s\S]*?<\/g>/);
  if (m) {
    return `${m[0]}<g class="cs-fg">${inner.slice(m[0].length)}</g>`;
  }
  return `<g class="cs-fg">${inner}</g>`;
}

function buildMotionCss(scope, trigger) {
  if (trigger === "none") return "";

  const keyframes = [
    `@keyframes ${scope}-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`,
    `@keyframes ${scope}-float-slow{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}`,
    `@keyframes ${scope}-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}`,
    `@keyframes ${scope}-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.72;transform:scale(.94)}}`,
    `@keyframes ${scope}-blink{0%,100%{opacity:1}50%{opacity:.22}}`,
    `@keyframes ${scope}-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`,
    `@keyframes ${scope}-tilt{0%,100%{transform:rotate(0deg)}30%{transform:rotate(-4deg)}70%{transform:rotate(4deg)}}`,
    `@keyframes ${scope}-wave{0%,100%{transform:rotate(0deg)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}`,
    `@keyframes ${scope}-pop{0%,100%{transform:scale(1)}45%{transform:scale(1.07)}}`,
    `@keyframes ${scope}-rise{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.12)}}`,
    `@keyframes ${scope}-scan{0%,100%{transform:translateY(0)}50%{transform:translateY(14px)}}`,
    `@keyframes ${scope}-slide{0%,100%{transform:translateX(0)}50%{transform:translateX(4px)}}`,
    `@keyframes ${scope}-dash{to{stroke-dashoffset:-24}}`,
  ].join("");

  let sel = (cls) => `#${scope}:hover .${cls},#${scope}.cs-active .${cls}`;
  if (trigger === "always" || trigger === "auto") {
    sel = (cls) => `#${scope} .${cls}`;
  }

  const rules = [
    `#${scope} .cs-anim{transform-box:fill-box;transform-origin:center;transition:transform .3s ease,opacity .3s ease}`,
    `#${scope} .cs-origin-bottom{transform-origin:50% 100%}`,
    `${sel("cs-float")}{animation:${scope}-float 2.6s ease-in-out infinite}`,
    `${sel("cs-float-slow")}{animation:${scope}-float-slow 3.4s ease-in-out infinite}`,
    `${sel("cs-bob")}{animation:${scope}-bob 2.2s ease-in-out infinite}`,
    `${sel("cs-pulse")}{animation:${scope}-pulse 2s ease-in-out infinite}`,
    `${sel("cs-blink")}{animation:${scope}-blink 1.6s ease-in-out infinite}`,
    `${sel("cs-spin")}{animation:${scope}-spin 9s linear infinite}`,
    `${sel("cs-spin-slow")}{animation:${scope}-spin 12s linear infinite}`,
    `${sel("cs-tilt")}{animation:${scope}-tilt 2.4s ease-in-out infinite}`,
    `${sel("cs-wave")}{animation:${scope}-wave 2s ease-in-out infinite}`,
    `${sel("cs-pop")}{animation:${scope}-pop 1.9s ease-in-out infinite}`,
    `${sel("cs-rise")}{animation:${scope}-rise 2.2s ease-in-out infinite}`,
    `${sel("cs-scan")}{animation:${scope}-scan 2.4s ease-in-out infinite}`,
    `${sel("cs-slide")}{animation:${scope}-slide 2.2s ease-in-out infinite}`,
    `${sel("cs-dash")}{animation:${scope}-dash 2.2s linear infinite}`,
    `@media (prefers-reduced-motion:reduce){#${scope} .cs-anim{animation:none!important}}`,
  ].join("");

  return keyframes + rules;
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Render a spot descriptor into a self-contained animated SVG string.
 */
export function renderSpot(spot, options = {}) {
  const {
    accent = "#2563EB",
    theme = "auto",
    trigger = "hover",
    width = WIDTH,
    height = HEIGHT,
    className = "",
    scopeId,
    active = false,
  } = options;

  const variant = normalizeVariant(options.variant ?? options.style ?? DEFAULT_VARIANT);
  const safeId = String(spot.id || "spot").replace(/[^a-zA-Z0-9_-]/g, "");
  const scope = scopeId || `cs-${safeId}-${variant}`;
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

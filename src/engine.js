/**
 * craft-spots — Deterministic Editorial Layered SVG Rendering & Motion Engine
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

export const VIEWBOX = "0 0 240 180";
export const WIDTH = 240;
export const HEIGHT = 180;

/**
 * Parse a 3- or 6-digit hex color into { r, g, b }.
 */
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
  return { r: 99, g: 102, b: 241 }; // fallback Indigo
}

function clampByte(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function rgbToHex({ r, g, b }) {
  return (
    "#" +
    [r, g, b]
      .map((v) => clampByte(v).toString(16).padStart(2, "0"))
      .join("")
  );
}

function mixRgb(a, b, t) {
  return {
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  };
}

function relativeLuminance({ r, g, b }) {
  const toLinear = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Derive full light and dark CSS custom property tokens from a single accent color.
 */
export function deriveTokens(accentHex = "#6366F1") {
  const rgb = parseHex(accentHex);
  const lum = relativeLuminance(rgb);

  // In dark mode, lift very dark accents (like Slate) so they pop crisply on #18181B
  const darkAccentRgb =
    lum < 0.14 ? mixRgb(rgb, { r: 255, g: 255, b: 255 }, 0.34) : mixRgb(rgb, { r: 255, g: 255, b: 255 }, 0.12);
  const strongLightRgb = mixRgb(rgb, { r: 9, g: 9, b: 11 }, 0.18);
  const strongDarkRgb = mixRgb(darkAccentRgb, { r: 255, g: 255, b: 255 }, 0.18);

  const rgba = (c, a) => `rgba(${clampByte(c.r)}, ${clampByte(c.g)}, ${clampByte(c.b)}, ${a})`;

  const light = {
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
    "--cs-shadow": "rgba(9, 9, 11, 0.08)",
    "--cs-white": "#FFFFFF",
  };

  const dark = {
    "--cs-accent": rgbToHex(darkAccentRgb),
    "--cs-accent-strong": rgbToHex(strongDarkRgb),
    "--cs-accent-soft": rgba(darkAccentRgb, 0.20),
    "--cs-accent-mid": rgba(darkAccentRgb, 0.36),
    "--cs-accent-faint": rgba(darkAccentRgb, 0.11),
    "--cs-ink": "#F4F4F5",
    "--cs-ink-muted": "#A1A1AA",
    "--cs-surface": "#18181B",
    "--cs-surface-2": "#27272A",
    "--cs-surface-3": "#3F3F46",
    "--cs-shadow": "rgba(0, 0, 0, 0.42)",
    "--cs-white": "#FFFFFF",
  };

  return { light, dark };
}

function tokenDecl(map) {
  return Object.entries(map)
    .map(([k, v]) => `${k}:${v}`)
    .join(";");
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
 * Render a spot illustration descriptor into a clean, standalone SVG string.
 *
 * @param {object} spot - Spot descriptor with id, name, description, render(ctx)
 * @param {object} [options]
 * @param {string} [options.accent="#6366F1"] - Single brand accent hex
 * @param {"light"|"dark"|"auto"} [options.theme="auto"] - Color theme
 * @param {"hover"|"always"|"auto"|"none"} [options.trigger="hover"] - Animation trigger
 * @param {number|string} [options.width=240] - SVG width attribute
 * @param {number|string} [options.height=180] - SVG height attribute
 * @param {string} [options.className=""] - Optional CSS class on root <svg>
 * @param {string} [options.scopeId] - Optional deterministic scope ID (defaults to cs-<id>)
 * @param {boolean} [options.active=false] - Force active animation state (for QA/screenshots)
 * @returns {string}
 */
export function renderSpot(spot, options = {}) {
  const {
    accent = "#6366F1",
    theme = "auto",
    trigger = "hover",
    width = WIDTH,
    height = HEIGHT,
    className = "",
    scopeId,
    active = false,
  } = options;

  const safeId = String(spot.id || "spot").replace(/[^a-zA-Z0-9_-]/g, "");
  const accentSlug = String(accent || "6366f1").replace(/[^a-zA-Z0-9]/g, "").toLowerCase().slice(0, 6);
  const scope = scopeId || `cs-${safeId}-${theme}-${accentSlug}`;
  const tokens = deriveTokens(accent);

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
  const motionCss = buildMotionCss(scope, trigger);

  const inner = typeof spot.render === "function" ? spot.render({ scope, accent, theme }) : String(spot.svg || "");

  const classes = ["craft-spot", active ? "cs-active" : "", className].filter(Boolean).join(" ");
  const titleText = escapeXml(spot.name || spot.id);
  const descText = escapeXml(spot.description || "");

  return [
    `<svg id="${scope}" class="${classes}" xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" width="${width}" height="${height}" fill="none" role="img" aria-label="${titleText}" data-spot="${safeId}" data-theme="${theme}">`,
    `<title>${titleText}</title>`,
    descText ? `<desc>${descText}</desc>` : "",
    `<style>${baseCss}${themeCss}${motionCss}</style>`,
    inner,
    `</svg>`,
  ].join("");
}

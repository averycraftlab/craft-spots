/**
 * craft-spots — Editorial Layered Spot Primitives
 * Every primitive follows the 240x180 grid, 2px primary / 1.5px detail stroke grammar,
 * and single-accent CSS token palette so all 108 spots feel drawn by one senior illustrator.
 */

/**
 * Layer 1: Soft organic/geometric tinted backdrop + subtle editorial dot cluster.
 * Variants: "blob" | "pill" | "arch" | "halo" | "diamond" | "cloud-bg"
 */
export function backdrop(variant = "blob", opts = {}) {
  const cx = opts.cx ?? 120;
  const cy = opts.cy ?? 92;
  const dots = opts.dots !== false;

  let shape = "";
  switch (variant) {
    case "pill":
      shape = `<rect x="${cx - 68}" y="${cy - 44}" width="136" height="88" rx="44" fill="var(--cs-accent-soft)"/>`;
      break;
    case "arch":
      shape = `<path d="M${cx - 62} ${cy + 46}V${cy - 4}a62 56 0 0 1 124 0v50a14 14 0 0 1-14 14H${cx - 48}a14 14 0 0 1-14-14Z" fill="var(--cs-accent-soft)"/>`;
      break;
    case "halo":
      shape = `<circle cx="${cx}" cy="${cy}" r="58" fill="var(--cs-accent-soft)"/><circle cx="${cx}" cy="${cy}" r="42" fill="var(--cs-accent-faint)"/>`;
      break;
    case "diamond":
      shape = `<rect x="${cx - 48}" y="${cy - 48}" width="96" height="96" rx="22" transform="rotate(45 ${cx} ${cy})" fill="var(--cs-accent-soft)"/>`;
      break;
    case "cloud-bg":
      shape = `<path d="M${cx - 58} ${cy + 26}a26 26 0 0 1 4-51 38 38 0 0 1 73-7 28 28 0 0 1 35 28c0 16-13 30-29 30H${cx - 58}Z" fill="var(--cs-accent-soft)"/>`;
      break;
    case "blob":
    default:
      shape = `<path d="M${cx - 64} ${cy + 8}c-4-32 22-56 58-54 34 2 66 18 68 50 2 30-24 48-60 48-38 0-62-14-66-44Z" fill="var(--cs-accent-soft)"/>`;
      break;
  }

  const dotGroup = dots
    ? `<g fill="var(--cs-accent)" opacity="0.28"><circle cx="44" cy="40" r="2.2"/><circle cx="54" cy="40" r="1.5"/><circle cx="44" cy="50" r="1.5"/><circle cx="196" cy="130" r="2.2"/><circle cx="186" cy="130" r="1.5"/><circle cx="196" cy="120" r="1.5"/></g>`
    : "";

  return `<g class="cs-backdrop">${shape}${dotGroup}</g>`;
}

/**
 * Layer 2: Crisp ground shadow ellipse.
 */
export function shadow(cx = 120, cy = 152, rx = 56, ry = 7) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="var(--cs-shadow)"/>`;
}

/**
 * Reusable 4-point editorial sparkle.
 */
export function sparkle(x, y, r = 7, cls = "cs-anim cs-pulse") {
  const i = r * 0.28;
  const n = (v) => Number(v).toFixed(1);
  return `<path class="${cls}" d="M${n(x)} ${n(y - r)}C${n(x)} ${n(y - i)} ${n(x + i)} ${n(y)} ${n(x + r)} ${n(y)}C${n(x + i)} ${n(y)} ${n(x)} ${n(y + i)} ${n(x)} ${n(y + r)}C${n(x)} ${n(y + i)} ${n(x - i)} ${n(y)} ${n(x - r)} ${n(y)}C${n(x - i)} ${n(y)} ${n(x)} ${n(y - i)} ${n(x)} ${n(y - r)}Z" fill="var(--cs-accent)"/>`;
}

/**
 * Subtle floating plus accent.
 */
export function plus(x, y, r = 4, cls = "") {
  return `<g class="${cls}" stroke="var(--cs-accent)" stroke-width="1.8" stroke-linecap="round"><line x1="${x - r}" y1="${y}" x2="${x + r}" y2="${y}"/><line x1="${x}" y1="${y - r}" x2="${x}" y2="${y + r}"/></g>`;
}

/**
 * Layered rounded card.
 */
export function card(x, y, w, h, opts = {}) {
  const rx = opts.rx ?? 10;
  const fill = opts.fill ?? "var(--cs-surface)";
  const stroke = opts.stroke ?? "var(--cs-ink)";
  const sw = opts.sw ?? 2;
  const dash = opts.dash ? ` stroke-dasharray="${opts.dash}"` : "";
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash}/>`;
}

/**
 * App / browser window frame with 3 header dots and divider line.
 */
export function appWindow(x, y, w, h, opts = {}) {
  const rx = opts.rx ?? 10;
  const headerH = opts.headerH ?? 20;
  const fill = opts.fill ?? "var(--cs-surface)";
  return [
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="var(--cs-ink)" stroke-width="2"/>`,
    `<path d="M${x + 1} ${y + headerH}H${x + w - 1}" stroke="var(--cs-ink)" stroke-width="1.5"/>`,
    `<circle cx="${x + 11}" cy="${y + headerH / 2}" r="2.2" fill="var(--cs-accent)"/>`,
    `<circle cx="${x + 19}" cy="${y + headerH / 2}" r="2.2" fill="var(--cs-surface-3)"/>`,
    `<circle cx="${x + 27}" cy="${y + headerH / 2}" r="2.2" fill="var(--cs-surface-3)"/>`,
  ].join("");
}

/**
 * Skeleton / text placeholder line.
 */
export function textLine(x, y, w, h = 5, fill = "var(--cs-surface-3)") {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${(h / 2).toFixed(1)}" fill="${fill}"/>`;
}

/**
 * Circular accent or ink badge with optional symbol inside.
 */
export function badge(cx, cy, r = 14, inner = "", opts = {}) {
  const fill = opts.fill ?? "var(--cs-accent)";
  const stroke = opts.stroke ?? "var(--cs-ink)";
  const cls = opts.cls ?? "cs-anim cs-pop";
  return `<g class="${cls}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>${inner}</g>`;
}

/**
 * Clean checkmark path centered around (cx, cy).
 */
export function checkMark(cx, cy, s = 6, color = "var(--cs-white)", sw = 2.2) {
  return `<path d="M${cx - s} ${cy + 0.5}l${(s * 0.7).toFixed(1)} ${(s * 0.75).toFixed(1)} ${(s * 1.4).toFixed(1)}-${(s * 1.5).toFixed(1)}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/**
 * Clean X mark centered around (cx, cy).
 */
export function xMark(cx, cy, s = 5, color = "var(--cs-white)", sw = 2.2) {
  return `<path d="M${cx - s} ${cy - s}L${cx + s} ${cy + s}M${cx + s} ${cy - s}L${cx - s} ${cy + s}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>`;
}

/**
 * Clean avatar circle with head & shoulders silhouette.
 */
export function avatar(cx, cy, r = 14, accentFill = false) {
  const fg = accentFill ? "var(--cs-accent)" : "var(--cs-ink)";
  return [
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--cs-surface)"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${accentFill ? "var(--cs-accent-mid)" : "var(--cs-surface-2)"}" stroke="var(--cs-ink)" stroke-width="2"/>`,
    `<circle cx="${cx}" cy="${cy - r * 0.22}" r="${(r * 0.3).toFixed(1)}" fill="${fg}"/>`,
    `<path d="M${(cx - r * 0.48).toFixed(1)} ${(cy + r * 0.56).toFixed(1)}c${(r * 0.14).toFixed(1)}-${(r * 0.36).toFixed(1)} ${(r * 0.82).toFixed(1)}-${(r * 0.36).toFixed(1)} ${(r * 0.96).toFixed(1)} 0" stroke="${fg}" stroke-width="1.8" stroke-linecap="round"/>`,
  ].join("");
}

/**
 * Clean cloud shape centered around (cx, cy) with scale s.
 */
export function cloud(cx, cy, s = 1, fill = "var(--cs-surface)") {
  return `<g transform="translate(${cx},${cy}) scale(${s})"><path d="M-34 18h66a16 16 0 0 0 3-31.7A24 24 0 0 0-11-20a20 20 0 0 0-19 14.5A14 14 0 0 0-34 18Z" fill="${fill}" stroke="var(--cs-ink)" stroke-width="${(2 / s).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}

/**
 * Clean shield shape centered around (cx, cy).
 */
export function shield(cx, cy, w = 52, h = 62, fill = "var(--cs-surface)") {
  const hw = w / 2;
  const hh = h / 2;
  return `<path d="M${cx} ${cy - hh}L${cx + hw} ${cy - hh + 12}v${(hh * 0.72).toFixed(1)}c0 ${(hh * 0.75).toFixed(1)}-${(hw * 0.45).toFixed(1)} ${(hh * 1.1).toFixed(1)}-${hw} ${(hh * 1.32).toFixed(1)}-${(hw * 0.55).toFixed(1)}-${(hh * 0.22).toFixed(1)}-${hw}-${(hh * 0.57).toFixed(1)}-${hw}-${(hh * 1.32).toFixed(1)}v-${(hh * 0.72).toFixed(1)}L${cx} ${cy - hh}Z" fill="${fill}" stroke="var(--cs-ink)" stroke-width="2" stroke-linejoin="round"/>`;
}

/**
 * Clean speech bubble.
 */
export function bubble(x, y, w, h, tail = "left", fill = "var(--cs-surface)") {
  const r = 10;
  const tailPath =
    tail === "left"
      ? `L${x + 18} ${y + h}L${x + 10} ${y + h + 9}L${x + 12} ${y + h}`
      : `L${x + w - 12} ${y + h}L${x + w - 10} ${y + h + 9}L${x + w - 18} ${y + h}`;
  return `<path d="M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1-${r} ${r}${tailPath}H${x + r}a${r} ${r} 0 0 1-${r}-${r}V${y + r}a${r} ${r} 0 0 1 ${r}-${r}Z" fill="${fill}" stroke="var(--cs-ink)" stroke-width="2" stroke-linejoin="round"/>`;
}

/**
 * Clean gear centered at (cx, cy).
 */
export function gear(cx, cy, rOuter = 16, rInner = 11, teeth = 8, fill = "var(--cs-surface-2)") {
  const pts = [];
  const step = (Math.PI * 2) / (teeth * 2);
  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = i * step - Math.PI / 2;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return `<g><polygon points="${pts.join(" ")}" fill="${fill}" stroke="var(--cs-ink)" stroke-width="2" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy}" r="${(rInner * 0.48).toFixed(1)}" fill="var(--cs-surface)" stroke="var(--cs-ink)" stroke-width="1.8"/></g>`;
}

/**
 * Clean magnifying glass with handle at 45 deg.
 */
export function magnifier(cx, cy, r = 20, cls = "cs-anim cs-bob", inner = "") {
  const hx1 = (cx + r * 0.72).toFixed(1);
  const hy1 = (cy + r * 0.72).toFixed(1);
  const hx2 = (cx + r * 1.45).toFixed(1);
  const hy2 = (cy + r * 1.45).toFixed(1);
  return [
    `<g class="${cls}">`,
    `<line x1="${hx1}" y1="${hy1}" x2="${hx2}" y2="${hy2}" stroke="var(--cs-ink)" stroke-width="5" stroke-linecap="round"/>`,
    `<line x1="${hx1}" y1="${hy1}" x2="${hx2}" y2="${hy2}" stroke="var(--cs-accent)" stroke-width="2.2" stroke-linecap="round"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--cs-surface)" stroke="var(--cs-ink)" stroke-width="2.2"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${(r - 4.5).toFixed(1)}" fill="var(--cs-accent-soft)"/>`,
    `<path d="M${(cx - r * 0.45).toFixed(1)} ${(cy - r * 0.25).toFixed(1)}a${(r * 0.55).toFixed(1)} ${(r * 0.55).toFixed(1)} 0 0 1 ${(r * 0.65).toFixed(1)}-${(r * 0.35).toFixed(1)}" stroke="var(--cs-surface)" stroke-width="2" stroke-linecap="round"/>`,
    inner,
    `</g>`,
  ].join("");
}

/**
 * Document sheet with folded top-right corner.
 */
export function docSheet(x, y, w, h, fold = 14, fill = "var(--cs-surface)") {
  return [
    `<path d="M${x + 6} ${y}H${x + w - fold}L${x + w} ${y + fold}V${y + h - 6}a6 6 0 0 1-6 6H${x + 6}a6 6 0 0 1-6-6V${y + 6}a6 6 0 0 1 6-6Z" fill="${fill}" stroke="var(--cs-ink)" stroke-width="2" stroke-linejoin="round"/>`,
    `<path d="M${x + w - fold} ${y}v${fold - 2}a2 2 0 0 0 2 2h${fold - 2}" fill="var(--cs-surface-2)" stroke="var(--cs-ink)" stroke-width="1.8" stroke-linejoin="round"/>`,
  ].join("");
}

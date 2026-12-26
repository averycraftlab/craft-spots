import { renderSpot, deriveTokens, normalizeVariant, getStyleMeta, DEFAULT_VARIANT, PALETTES, STYLES, STYLE_MAP, VIEWBOX, WIDTH, HEIGHT } from "./engine.js";
import { spots, CATEGORIES } from "./data.js";

export const spotMap = new Map(spots.map((s) => [s.id, s]));

export function getSpot(id) {
  return spotMap.get(id) || null;
}

export function renderSpotById(id, options = {}) {
  const spot = getSpot(id);
  if (!spot) throw new Error(`Unknown craft-spots illustration: "${id}"`);
  return renderSpot(spot, options);
}

export function searchSpots(query = "", category = "all") {
  const q = String(query || "").trim().toLowerCase();
  return spots.filter((s) => {
    if (category && category !== "all" && s.category !== category) return false;
    if (!q) return true;
    const copy = s.emptyCopy || {};
    const hay = [s.id, s.name, s.nameZh, s.category, s.description, copy.title, copy.body, copy.titleZh, copy.bodyZh, ...(s.keywords || [])].join(" ").toLowerCase();
    return hay.includes(q);
  });
}

export function getEmptyCopy(spotOrId, lang = "en") {
  const id = typeof spotOrId === "string" ? spotOrId : spotOrId && spotOrId.id;
  const spot = getSpot(id);
  const copy = spot && spot.emptyCopy;
  if (!copy) return null;
  if (lang === "zh") return { title: copy.titleZh, body: copy.bodyZh, cta: copy.ctaZh };
  return { title: copy.title, body: copy.body, cta: copy.cta };
}

export { renderSpot, deriveTokens, normalizeVariant, getStyleMeta, DEFAULT_VARIANT, PALETTES, STYLES, STYLE_MAP, VIEWBOX, WIDTH, HEIGHT, spots, CATEGORIES };

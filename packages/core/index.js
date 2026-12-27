import { renderSpot, deriveTokens, normalizeVariant, getStyleMeta, DEFAULT_VARIANT, PALETTES, STYLES, STYLE_MAP, VIEWBOX, WIDTH, HEIGHT } from "./engine.js";
import { spots, CATEGORIES } from "./data.js";
import { searchSpotList } from "./search-spots.js";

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
  return searchSpotList(spots, query, category);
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

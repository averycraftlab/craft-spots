import {
  renderSpot,
  deriveTokens,
  normalizeVariant,
  getStyleMeta,
  DEFAULT_VARIANT,
  PALETTES,
  STYLES,
  STYLE_MAP,
  VIEWBOX,
  WIDTH,
  HEIGHT,
} from "./engine.js";
import { emptySpots } from "./illustrations/empty.js";
import { searchSpots as searchCategorySpots } from "./illustrations/search.js";
import { aiSpots } from "./illustrations/ai.js";
import { errorSpots } from "./illustrations/errors.js";
import { successSpots } from "./illustrations/success.js";
import { securitySpots } from "./illustrations/security.js";
import { fileSpots } from "./illustrations/files.js";
import { teamSpots } from "./illustrations/team.js";
import { analyticsSpots } from "./illustrations/analytics.js";
import { developerSpots } from "./illustrations/developer.js";
import { EMPTY_COPY, getEmptyCopy } from "./empty-copy.js";

export const CATEGORIES = [
  { id: "empty",     name: "Empty States",         nameZh: "空状态" },
  { id: "search",    name: "Search & Discovery",   nameZh: "搜索与发现" },
  { id: "ai",        name: "AI & Agents",          nameZh: "AI 与智能体" },
  { id: "errors",    name: "Errors & Status",      nameZh: "错误与状态" },
  { id: "success",   name: "Success & Milestones", nameZh: "成功与里程碑" },
  { id: "security",  name: "Auth & Security",      nameZh: "认证与安全" },
  { id: "files",     name: "Files & Media",        nameZh: "文件与媒体" },
  { id: "team",      name: "Team & Collaboration", nameZh: "团队与协作" },
  { id: "analytics", name: "Analytics & Billing",  nameZh: "数据与计费" },
  { id: "developer", name: "Developer & DevOps",   nameZh: "开发者与集成" },
];

export const spots = [
  ...emptySpots,
  ...searchCategorySpots,
  ...aiSpots,
  ...errorSpots,
  ...successSpots,
  ...securitySpots,
  ...fileSpots,
  ...teamSpots,
  ...analyticsSpots,
  ...developerSpots,
].map((spot) => ({ ...spot, emptyCopy: EMPTY_COPY[spot.id] || null }));

export const spotMap = new Map(spots.map((s) => [s.id, s]));

export function getSpot(id) {
  return spotMap.get(id) || null;
}

export function renderSpotById(id, options = {}) {
  const spot = getSpot(id);
  if (!spot) {
    throw new Error(`Unknown craft-spots illustration: "${id}"`);
  }
  return renderSpot(spot, options);
}

export function searchSpots(query = "", category = "all") {
  const q = String(query || "").trim().toLowerCase();
  return spots.filter((s) => {
    if (category && category !== "all" && s.category !== category) return false;
    if (!q) return true;
    const copy = s.emptyCopy || {};
    const hay = [s.id, s.name, s.nameZh, s.category, s.description, copy.title, copy.body, copy.titleZh, copy.bodyZh, ...(s.keywords || [])]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
}

export {
  renderSpot,
  deriveTokens,
  normalizeVariant,
  getStyleMeta,
  DEFAULT_VARIANT,
  PALETTES,
  STYLES,
  STYLE_MAP,
  VIEWBOX,
  WIDTH,
  HEIGHT,
  EMPTY_COPY,
  getEmptyCopy,
};

export { buildSnippet, assertSnippetValid, toPascal as snippetPascal } from "./snippets.js";

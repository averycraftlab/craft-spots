const CJK = /[\u3400-\u9fff]/;

export function searchTokens(value) {
  return String(value || "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function fieldsFor(spot) {
  const copy = spot.emptyCopy || {};
  return {
    id: String(spot.id || "").toLowerCase(),
    name: String(spot.name || "").toLowerCase(),
    nameZh: String(spot.nameZh || ""),
    category: String(spot.category || "").toLowerCase(),
    description: String(spot.description || ""),
    title: String(copy.title || ""),
    body: String(copy.body || ""),
    titleZh: String(copy.titleZh || ""),
    bodyZh: String(copy.bodyZh || ""),
    keywords: (spot.keywords || []).map((keyword) => String(keyword)),
  };
}

function latinTokens(fields) {
  return new Set(
    searchTokens(
      [fields.id, fields.name, fields.category, fields.description, fields.title, fields.body, ...fields.keywords].join(" ")
    )
  );
}

function tokenMatches(queryToken, tokens) {
  for (const token of tokens) {
    if (token === queryToken || token.startsWith(queryToken)) return true;
    // Keep short compounds such as email/inbox searchable without restoring
    // accidental 4-letter infixes like rate inside generate or celebrate.
    const leftover = token.length - queryToken.length;
    if (queryToken.length >= 3 && leftover > 0 && leftover <= 2 && token.endsWith(queryToken)) return true;
  }
  return false;
}

export function scoreSpot(spot, query) {
  const raw = String(query || "").trim();
  if (!raw) return 1;

  const q = raw.toLowerCase();
  const fields = fieldsFor(spot);
  const zhHay = [fields.nameZh, fields.titleZh, fields.bodyZh, ...fields.keywords].join(" ");

  if (CJK.test(raw)) {
    return zhHay.includes(raw) ? 40 : 0;
  }

  if (fields.id === q || fields.name === q) return 100;
  if (fields.id.startsWith(q) || fields.name.startsWith(q)) return 90;

  const queryTokens = searchTokens(q);
  if (!queryTokens.length) return zhHay.includes(raw) ? 30 : 0;

  const tokens = latinTokens(fields);
  if (!queryTokens.every((token) => tokenMatches(token, tokens))) {
    return fields.keywords.some((keyword) => CJK.test(keyword) && keyword.includes(raw)) ? 25 : 0;
  }

  const idTokens = searchTokens(fields.id);
  const nameTokens = searchTokens(fields.name);
  let score = 40;
  if (queryTokens.every((token) => tokenMatches(token, idTokens) || tokenMatches(token, nameTokens))) score += 30;
  if (queryTokens.every((token) => idTokens.includes(token) || nameTokens.includes(token))) score += 10;
  return score;
}

export function searchSpotList(spots, query = "", category = "all") {
  const ranked = [];
  spots.forEach((spot, index) => {
    if (category && category !== "all" && spot.category !== category) return;
    const score = scoreSpot(spot, query);
    if (score > 0) ranked.push({ spot, score, index });
  });
  ranked.sort((a, b) => b.score - a.score || a.index - b.index);
  return ranked.map((item) => item.spot);
}

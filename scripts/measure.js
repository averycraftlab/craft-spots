import crypto from "node:crypto";
import { PNG } from "pngjs";

export const RULES = {
  viewWidth: 240,
  viewHeight: 180,
  clipTolerance: 4,
  minAreaRatio: 0.18,
  maxAreaRatio: 0.88,
  maxCenterOffsetX: 36,
  maxCenterOffsetY: 32,
  minVisiblePixelRatio: 0.06,
};

/**
 * Hash inner SVG geometry for duplicate detection.
 */
export function hashSvgGeometry(svgString) {
  const stripped = String(svgString)
    .replace(/id="[^"]*"/g, "")
    .replace(/data-spot="[^"]*"/g, "")
    .replace(/<title>[\s\S]*?<\/title>/g, "")
    .replace(/<desc>[\s\S]*?<\/desc>/g, "")
    .replace(/<style>[\s\S]*?<\/style>/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return crypto.createHash("sha256").update(stripped).digest("hex").slice(0, 16);
}

/**
 * Check all spots for duplicate SVG geometry hashes.
 */
export function checkDistinctness(spots, renderFn) {
  const seen = new Map();
  const duplicates = [];
  for (const spot of spots) {
    const svg = renderFn(spot, { theme: "light", trigger: "none" });
    const hash = hashSvgGeometry(svg);
    if (seen.has(hash)) {
      duplicates.push({ id: spot.id, duplicateOf: seen.get(hash), hash });
    } else {
      seen.set(hash, spot.id);
    }
  }
  return { uniqueCount: seen.size, totalCount: spots.length, duplicates };
}

/**
 * Compute visible pixel ratio and contrast stats for a rectangular cell inside a PNG buffer.
 */
export function analyzeCellPixels(png, x0, y0, w, h, bgRgb) {
  let visiblePixels = 0;
  let highContrastPixels = 0;
  const total = w * h;

  for (let y = y0; y < y0 + h; y++) {
    if (y < 0 || y >= png.height) continue;
    for (let x = x0; x < x0 + w; x++) {
      if (x < 0 || x >= png.width) continue;
      const idx = (png.width * y + x) << 2;
      const r = png.data[idx];
      const g = png.data[idx + 1];
      const b = png.data[idx + 2];
      const dist = Math.abs(r - bgRgb.r) + Math.abs(g - bgRgb.g) + Math.abs(b - bgRgb.b);
      if (dist > 22) visiblePixels++;
      if (dist > 140) highContrastPixels++;
    }
  }

  return {
    visibleRatio: visiblePixels / Math.max(1, total),
    highContrastRatio: highContrastPixels / Math.max(1, total),
  };
}

/**
 * Decode a PNG buffer with pngjs.
 */
export function decodePng(buffer) {
  return PNG.sync.read(buffer);
}

/**
 * Evaluate quantitative visual metrics for one illustration.
 */
export function evaluateSpotMetrics(m) {
  const issues = [];

  if (m.runtimeError) {
    issues.push(`Runtime/SVG error: ${m.runtimeError}`);
  }

  if (!m.bbox || m.bbox.width <= 0 || m.bbox.height <= 0) {
    issues.push("Empty or invalid SVG bounding box");
  } else {
    const { x, y, width, height } = m.bbox;
    const tol = RULES.clipTolerance;
    if (x < -tol || y < -tol || x + width > RULES.viewWidth + tol || y + height > RULES.viewHeight + tol) {
      issues.push(`Out-of-bounds clipping: bbox=(${x.toFixed(1)}, ${y.toFixed(1)}, ${width.toFixed(1)}×${height.toFixed(1)})`);
    }

    const areaRatio = (width * height) / (RULES.viewWidth * RULES.viewHeight);
    if (areaRatio < RULES.minAreaRatio) {
      issues.push(`Subject too small: areaRatio=${(areaRatio * 100).toFixed(1)}%`);
    }
    if (areaRatio > RULES.maxAreaRatio) {
      issues.push(`Subject overcrowded: areaRatio=${(areaRatio * 100).toFixed(1)}%`);
    }

    const cx = x + width / 2;
    const cy = y + height / 2;
    if (Math.abs(cx - RULES.viewWidth / 2) > RULES.maxCenterOffsetX) {
      issues.push(`Horizontal imbalance: cx=${cx.toFixed(1)}`);
    }
    if (Math.abs(cy - RULES.viewHeight / 2) > RULES.maxCenterOffsetY) {
      issues.push(`Vertical imbalance: cy=${cy.toFixed(1)}`);
    }
  }

  if (m.animatedNodes < 1) {
    issues.push("Missing micro-motion (.cs-anim element)");
  }

  if (m.activeAnimations < 1) {
    issues.push("CSS animation not active in Chromium when triggered");
  }

  if (typeof m.lightVisibleRatio === "number" && m.lightVisibleRatio < RULES.minVisiblePixelRatio) {
    issues.push(`Low light-mode visibility: ${(m.lightVisibleRatio * 100).toFixed(1)}%`);
  }

  if (typeof m.darkVisibleRatio === "number" && m.darkVisibleRatio < RULES.minVisiblePixelRatio) {
    issues.push(`Low dark-mode visibility: ${(m.darkVisibleRatio * 100).toFixed(1)}%`);
  }

  if (typeof m.smallVisibleRatio === "number" && m.smallVisibleRatio < RULES.minVisiblePixelRatio) {
    issues.push(`Low 120×90 small-size legibility: ${(m.smallVisibleRatio * 100).toFixed(1)}%`);
  }

  return {
    id: m.id,
    pass: issues.length === 0,
    issues,
  };
}

# craft-spots Visual Design Grammar (Hard Rules)

Every illustration in `craft-spots` MUST obey these rules so any AI agent or designer produces artwork that looks drawn by the exact same senior brand illustrator.

## 1. Canvas & Safe Zone
- **ViewBox**: `0 0 240 180` (4:3 spot aspect ratio).
- **Safe Drawing Box**: `x: 24..216`, `y: 16..164`. Never draw strokes or shapes outside `0..240 × 0..180`.
- **Subject Coverage**: Total bounding box should occupy **20%–85%** of the canvas area.
- **Visual Balance**: Center of the bounding box must remain within `±36px` horizontally and `±32px` vertically of `(120, 90)`.

## 2. Four-Layer Architecture
1. **Backdrop**: One soft accent-tinted organic or geometric backdrop (`backdrop("blob" | "pill" | "arch" | "halo" | "diamond" | "cloud-bg")`) with subtle corner editorial dots.
2. **Ground Shadow**: One crisp grounding ellipse (`shadow(120, 152, 48..62, 7)`) using `var(--cs-shadow)`.
3. **Layered Subject**: Back recessed surface (`var(--cs-surface-2)`), primary crisp foreground (`var(--cs-surface)`), and accent focal element (`var(--cs-accent)` / `var(--cs-accent-soft)` / `var(--cs-accent-mid)`).
4. **Editorial Accents**: 1–2 small `sparkle()` or `plus()` accents to create polish without clutter.

## 3. Stroke & Corner Grammar
- **Primary outlines**: `stroke="var(--cs-ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`.
- **Secondary details / dividers**: `stroke-width="1.5"`.
- **Corner radii**: `rx="10".."12"` for main cards/windows, `rx="5".."8"` for inner cards/pills, pill caps for text skeleton lines.
- **Occlusion**: Overlapping foreground shapes MUST have an opaque `var(--cs-surface)` backing underneath translucent accent fills (`--cs-accent-soft` / `--cs-accent-mid`) so back outlines never bleed through.

## 4. Single-Accent Color Tokens (Zero Hardcoded Hex!)
Never write raw hex colors inside illustration geometry. Always use:
- `var(--cs-accent)` — primary brand accent (solid badges, key focal strokes, active highlights)
- `var(--cs-accent-soft)` — 14% light / 20% dark tint (backdrops, soft fills)
- `var(--cs-accent-mid)` — 28% light / 36% dark tint (secondary fills, active chips)
- `var(--cs-ink)` — crisp primary outline (`#18181B` light / `#F4F4F5` dark)
- `var(--cs-ink-muted)` — subtle dashed paths & secondary details
- `var(--cs-surface)` — primary foreground card fill (`#FFFFFF` light / `#18181B` dark)
- `var(--cs-surface-2)` — recessed secondary card fill
- `var(--cs-surface-3)` — skeleton placeholder lines
- `var(--cs-white)` — crisp white glyphs inside solid `var(--cs-accent)` badges

## 5. Semantic Micro-Motion Vocabulary
Every illustration MUST include at least one meaningful animated focal element using `class="cs-anim <motion>"`:
- `cs-float` / `cs-float-slow` — gentle vertical levitation (paper planes, floating cards, clouds, crowns)
- `cs-bob` — playful vertical + 2.5° tilt (pins, keys, badges, cursors)
- `cs-pulse` — soft scale + opacity breath (sparkles, status dots, waveforms, shields)
- `cs-tilt` — subtle ±3.5° mechanical rock (compass needle, hourglass, pen, gauge)
- `cs-spin-slow` — continuous 12s rotation (radar sweep, sync arrows, gears)
- `cs-scan` — horizontal ±5px sweep (magnifying glass, sliders, plug)
- `cs-pop` — crisp elastic pop (check badges, send buttons, upvote pills)
- `cs-wave` — gentle ±5° sway (bell, hanging tag)
- `cs-rise` — upward lift (rocket, flame, upload arrow, growth bar, vision scan beam)
- `cs-blink` — crisp cursor/LED blink (terminal cursor, prompt caret, live dot)
- `cs-dash` — marching dashed connector flow (agent workflows, git branches, webhooks, SSO bridge)

## 6. Quantitative Self-Check Gate
Before accepting any illustration, run:
```bash
node scripts/check.mjs --only <id> --with ai-thinking,empty-inbox
```
Required passing thresholds:
- 0 console/runtime/SVG errors
- 0 duplicate geometry hashes across the full library
- Bounding box strictly inside `0..240 × 0..180` (±4px tolerance)
- Light mode, Dark mode, and `120×90` small-size visible pixel ratio >= 6%
- >= 1 active CSS animation verified in headless Chromium

## 7. Primitive Reference (`src/primitives.js`)
- `backdrop(variant, { cx?, cy?, dots? })` — variants: `"blob" | "pill" | "arch" | "halo" | "diamond" | "cloud-bg"`
- `shadow(cx = 120, cy = 152, rx = 56, ry = 7)` — keep primary subject above `y = 142` for crisp 10px ground separation
- `card(x, y, w, h, { rx?, fill?, stroke?, sw?, dash? })` — rounded container card
- `appWindow(x, y, w, h, { rx?, headerH?, fill? })` — browser/app frame with 3 dots
- `textLine(x, y, w, h = 5, fill)` — pill-capped skeleton text bar
- `badge(cx, cy, r = 14, inner, { fill?, stroke?, cls? })` — circular accent badge
- `sparkle(x, y, r = 7, cls)` / `plus(x, y, r = 4, cls)` — editorial accents (keep 1–2 per spot)
- `avatar(cx, cy, r, accentFill)`, `cloud(cx, cy, s, fill)`, `shield(cx, cy, w, h, fill)`, `bubble(x, y, w, h, tail, fill)`, `gear(cx, cy, rOuter, rInner, teeth, fill)`, `magnifier(cx, cy, r, cls, inner)`, `docSheet(x, y, w, h, fold, fill)`

## 8. Silhouette & Small-Size Clarity (`120×90`)
- Every illustration must be recognizable in under 1 second at half size (`120×90`).
- Avoid micro-details smaller than `3px` or tiny body text; if using a glyph (`404`, `A`, `文`, `?`, `@`), keep `font-size >= 14` and bold weight.
- Never let a floating lid, badge, or sparkle touch `y < 24` or `x < 24 / x > 216`.

## 9. Multi-Style Compatibility (`layered` | `duotone` | `glass` | `editorial`)
- Because `src/engine.js` automatically maps CSS tokens (`--cs-surface`, `--cs-surface-2`, `--cs-accent`, `--cs-ink`) to gradients, frosted glass fills, and elevation filters across all 4 styles, **never hardcode raw colors or inline `filter` attributes** in spot geometry.
- Always keep `backdrop()` first and `shadow()` second so `engine.js` wraps the foreground layers cleanly inside `.cs-fg`.

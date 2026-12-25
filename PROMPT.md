# craft-spots Visual Design Grammar (Hard Rules — v0.3.0)

Every illustration in `craft-spots` MUST obey these rules so any AI agent or designer produces pure SVG-native artwork that renders cleanly across all **6 big-tech styles** (`saas-lofi-duotone`, `notion-ink`, `linear-micro-ui`, `isometric-vector`, `anthropic-warm`, `monochrome-glass`).

## 1. Canvas & Safe Zone
- **ViewBox**: `0 0 240 180` (4:3 spot aspect ratio).
- **Safe Drawing Box**: `x: 24..216`, `y: 16..164`. Never draw strokes or shapes outside `0..240 × 0..180`.
- **Subject Coverage**: Total bounding box should occupy **20%–85%** of the canvas area.
- **Visual Balance**: Center of the bounding box must remain within `±36px` horizontally and `±32px` vertically of `(120, 90)`.

## 2. Four-Layer Architecture
1. **Backdrop**: One soft accent-tinted organic or geometric backdrop (`backdrop("blob" | "pill" | "arch" | "halo" | "diamond" | "cloud-bg")`) with subtle corner editorial dots. Must be the first element so `src/engine.js` wraps all subsequent layers in `.cs-fg`.
2. **Ground Shadow**: One crisp grounding ellipse (`shadow(120, 152, 48..62, 7)`) using `var(--cs-shadow)`.
3. **Layered Subject**: Back recessed surface (`var(--cs-surface-2)`), primary crisp foreground (`var(--cs-surface)`), and accent focal element (`var(--cs-accent)` / `var(--cs-accent-soft)` / `var(--cs-accent-mid)`).
4. **Editorial Accents**: 1–2 small `sparkle()` or `plus()` accents to create polish without clutter.

## 3. Stroke & Corner Grammar
- **Primary outlines**: `stroke="var(--cs-ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"` (the engine adapts stroke weight per style: `1.4px` for `saas-lofi-duotone`, `1.85px` for `notion-ink`, `1.35px` for `linear-micro-ui`, `1.65px` for `isometric-vector`, `1.75px` for `anthropic-warm`, `1.15px` for `monochrome-glass`).
- **Secondary details / dividers**: `stroke-width="1.5"`.
- **Corner radii**: `rx="10".."12"` for main cards/windows, `rx="5".."8"` for inner cards/pills, pill caps for text skeleton lines.
- **Occlusion**: Overlapping foreground shapes MUST have an opaque `var(--cs-surface)` backing underneath translucent accent fills (`--cs-accent-soft` / `--cs-accent-mid`) so back outlines never bleed through.

## 4. Single-Accent Color Tokens (Zero Hardcoded Hex!)
Never write raw hex colors or inline SVG `filter` attributes inside illustration geometry. Always use:
- `var(--cs-accent)` — primary focal accent (badges, key focal strokes, active highlights)
- `var(--cs-accent-soft)` — soft tint (backdrops, soft fills)
- `var(--cs-accent-mid)` — medium tint (secondary fills, active chips)
- `var(--cs-ink)` — primary outline (neutral slate in SaaS Lo-Fi, pure black in Notion Ink, luminous edge in Linear Micro-UI, frosted chamfer rim in Monochrome Glass)
- `var(--cs-ink-muted)` — subtle dashed paths & secondary details
- `var(--cs-surface)` — primary foreground card fill
- `var(--cs-surface-2)` — recessed secondary card fill
- `var(--cs-surface-3)` — skeleton placeholder lines
- `var(--cs-white)` — crisp high-contrast glyphs inside solid `var(--cs-accent)` badges (automatically dark-on-frosted-white in `monochrome-glass`)

## 5. Semantic Micro-Motion Vocabulary
Every illustration MUST include at least one meaningful animated focal element using `class="cs-anim <motion>"`:
- `cs-float` / `cs-float-slow` — gentle vertical levitation (paper planes, floating cards, clouds, crowns)
- `cs-bob` — playful vertical lift (pins, keys, badges, cursors)
- `cs-pulse` — soft scale + opacity breath (sparkles, status dots, waveforms, shields)
- `cs-tilt` — subtle ±4° mechanical rock (compass needle, hourglass, pen, gauge)
- `cs-spin-slow` — continuous 12s rotation (radar sweep, sync arrows, gears)
- `cs-scan` — smooth vertical scan sweep (magnifying glass, vision scan)
- `cs-pop` — crisp elastic pop (check badges, send buttons, upvote pills)
- `cs-wave` — gentle ±8° sway (bell, hanging tag)
- `cs-rise` — upward scale lift (rocket, flame, upload arrow, growth bar)
- `cs-blink` — crisp cursor/LED blink (terminal cursor, prompt caret, live dot)
- `cs-dash` — marching dashed connector flow (agent workflows, git branches, webhooks, SSO bridge)

## 6. Quantitative Self-Check Gate (All 6 Styles)
Before accepting any illustration, run:
```bash
node scripts/check.mjs --all-variants --only <id> --with ai-thinking,empty-inbox
```
Required passing thresholds across all 6 variants:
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
- `avatar`, `cloud`, `shield`, `bubble`, `gear`, `magnifier`, `docSheet`

## 8. SVG-Native Discipline & Surface Metadata
- Never use fake 3D clay gradients, raster blur skins, or noisy filter hacks — every style must remain crisp, lightweight pure SVG vector geometry.
- Respect `getStyleMeta(variant).surface` (`"light"` vs `"dark"`): `linear-micro-ui` (`#0A0B10`) and `monochrome-glass` (`#0E1016`) are native dark-surface styles; `notion-ink` (`#FDFCFA`), `anthropic-warm` (`#FAF8F5`), `isometric-vector` (`#F8FAFC`), and `saas-lofi-duotone` (`#FFFFFF`) are native light-surface styles with full dark-mode support.

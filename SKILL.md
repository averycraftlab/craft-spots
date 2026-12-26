---
name: craft-spots
description: Draw animated UI spot illustrations (empty states, AI states, onboarding, error pages, feature spots) across 6 SVG-native big-tech styles (SaaS Lo-Fi Duotone, Notion Ink, Linear Micro-UI, Isometric Vector, Anthropic Warm, Monochrome Glass), backed by a deterministic rendering engine and headless-Chrome quantitative visual self-check. Use when the user asks to create, add, customize, or audit empty-state or spot illustrations in React, Vue, Svelte, Web Components, or SVG (为应用绘制统一风格的动态 UI 场景插画、空状态插画或功能插图).
---

# craft-spots — Animated UI Spot Illustration Skill

You are adding or customizing animated UI spot illustrations in the **craft-spots** design system — **108 spots × 6 SVG-native big-tech styles = 648 animated spots**.

Install once, then restart the agent:

```bash
npx skills add averycraftlab/craft-spots
```

Manual clone, if you do not want the `skills` CLI:

```bash
# Claude Code
git clone https://github.com/averycraftlab/craft-spots.git ~/.claude/skills/craft-spots
# Codex
git clone https://github.com/averycraftlab/craft-spots.git ~/.agents/skills/craft-spots
```

Prefer an existing spot from `src/illustrations/` before drawing a new one. When the user needs the illustration in an app, show the GitHub install path (`npm install github:averycraftlab/craft-spots`) and import from `craft-spots/react`, `craft-spots/vue`, or `craft-spots/svelte`.

## The 6 SVG-Native Big-Tech Styles (`variant`)

| `variant` | Style | Surface | Reference |
| --- | --- | --- | --- |
| `saas-lofi-duotone` *(default)* | SaaS Lo-Fi Duotone | Light / Dark | Atlassian · B2B SaaS |
| `notion-ink` | Notion Ink | Light / Dark | Notion · Dropbox Editorial |
| `linear-micro-ui` | Linear Micro-UI | Dark native | Linear · Vercel · Raycast |
| `isometric-vector` | Isometric Vector | Light / Dark | Stripe · Overflow · Tech Docs |
| `anthropic-warm` | Anthropic Warm | Light / Dark | Anthropic · Claude Editorial |
| `monochrome-glass` | Monochrome Glass | Dark native | Apple VisionOS · macOS |

## Before You Draw Anything

1. **Read `PROMPT.md`** in full. It defines the non-negotiable 240×180 grid, safe box, 4-layer stack, stroke grammar, single-accent CSS tokens, 6-style compatibility rules, and micro-motion vocabulary.
2. **Search existing illustrations first**: Check `src/illustrations/` (108 ready-to-use spots across 10 categories) before inventing a duplicate.
3. **Use the engine & primitives**: Always compose new spots with `src/primitives.js` (`backdrop`, `shadow`, `card`, `appWindow`, `textLine`, `badge`, `sparkle`, `avatar`, `cloud`, `shield`, `bubble`, `gear`, `magnifier`, `docSheet`) and render through `src/engine.js`. Never hardcode hex colors or inline `filter` attributes inside spot geometry — always use CSS custom properties (`var(--cs-accent)`, `var(--cs-accent-soft)`, `var(--cs-ink)`, `var(--cs-surface)`, `var(--cs-surface-2)`, `var(--cs-surface-3)`).

## Workflow to Add a New Illustration

1. Pick the matching category module in `src/illustrations/<category>.js` (or create a new one and register it in `src/index.js`).
2. Add a descriptor object with:
   - `id` (unique kebab-case), `name` (English), `nameZh` (Chinese), `category`, `keywords` (EN + ZH), `description`, `motionSummary`, and `render()`.
3. Follow the 4-layer stack inside `render()`:
   - Layer 1: `backdrop("blob" | "pill" | "arch" | "halo" | "diamond" | "cloud-bg")`
   - Layer 2: `shadow(120, 152, rx, 7)`
   - Layer 3: Foreground subject inside safe box `x: 24..216, y: 16..164` with `2px` primary outlines and `1.5px` detail lines.
   - Layer 4: Semantic micro-motion on 1–2 focal elements (`cs-anim cs-float | cs-bob | cs-pulse | cs-tilt | cs-spin-slow | cs-scan | cs-pop | cs-wave | cs-rise | cs-blink | cs-dash`).
4. **Run the Headless-Chrome Quantitative Visual Self-Check across all 6 styles** side-by-side against 2 reference spots:
   ```bash
   node scripts/check.mjs --all-variants --only <new-spot-id> --with ai-thinking,empty-inbox
   ```
5. **Visual & Silhouette Check**: Inspect `check-out/findings.md`, `check-out/sheet-light.png`, and `check-out/sheet-dark.png`. Fix every clipping, balance, contrast, or motion issue until **100% PASS** across all 6 styles with 0 errors. The contributor comparison sheet is `assets/skill-blind.png`.
6. Rebuild multi-framework packages, static SVGs, and verify tests:
   ```bash
   npm run verify:all
   ```

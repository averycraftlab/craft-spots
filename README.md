<div align="center">

# craft-spots

**An agent skill that draws animated UI spot illustrations in 6 SVG-native big-tech styles — 108 open-source spots × 6 styles = 648 ready-to-use empty states &amp; feature spots.**

[![CI](https://github.com/averycraftlab/craft-spots/actions/workflows/ci.yml/badge.svg)](https://github.com/averycraftlab/craft-spots/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Illustrations](https://img.shields.io/badge/spots-108%20%C3%97%206%20styles%20(648)-2563EB.svg)](https://averycraftlab.github.io/craft-spots/)
[![Live Gallery](https://img.shields.io/badge/gallery-live%20demo-10B981.svg)](https://averycraftlab.github.io/craft-spots/)

[Live Interactive Gallery](https://averycraftlab.github.io/craft-spots/) · [简体中文](README.zh-CN.md) · [Agent Skill (`SKILL.md`)](SKILL.md) · [Design Grammar (`PROMPT.md`)](PROMPT.md)

<br />

![craft-spots animated hero grid](assets/hero-grid.gif)

</div>

---

## One Illustration, 6 SVG-Native Big-Tech Styles

Every single one of the **108 illustrations** switches live across **6 production big-tech styles** via the `variant` prop — giving you **648 ready-to-use animated spots** with crisp vector craft and zero muddy raster filters:

![craft-spots 6 SVG-native big-tech styles showcase](docs/assets/style-showcase.png)

| `variant` | Style | Native Surface | Inspired By | Visual Grammar |
| --- | --- | --- | --- | --- |
| `saas-lofi-duotone` *(default)* | **SaaS Lo-Fi Duotone** | Light (`#FFFFFF`) / Dark | Atlassian · B2B SaaS | Neutral slate borders (`#CBD5E1`), soft card shadow, brand color strictly on focal badges |
| `notion-ink` | **Notion Ink** | Light (`#FDFCFA`) / Dark | Notion · Dropbox Editorial | Warm archival paper, confident `1.85px` black ink, crisp solid directional ground shadow |
| `linear-micro-ui` | **Linear Micro-UI** | Dark (`#0A0B10`) | Linear · Vercel · Raycast | Lifted dark slate cards, precision grid, crisp specular edges, single-point accent glow |
| `isometric-vector` | **Isometric Vector** | Light (`#F8FAFC`) / Dark | Stripe · Overflow · Tech Docs | Flat 3-step lit planes (`#FFFFFF / #EDF2F7 / #CBD5E1`), `30°` grid, hard offset shadow |
| `anthropic-warm` | **Anthropic Warm** | Light (`#FAF8F5`) / Dark | Anthropic · Claude Editorial | Warm parchment, sand editorial backdrop, espresso charcoal ink, warm terracotta focus |
| `monochrome-glass` | **Monochrome Glass** | Dark (`#0E1016`) | Apple VisionOS · macOS | Smoked neutral obsidian, translucent silver-frosted glass, crisp `1px` white chamfer rim |

---

## Why craft-spots?

Most SaaS &amp; AI apps need crisp empty states, onboarding spots, and error illustrations — but legacy free packs look dated, paid packs clash across pages, and asking an AI to draw raw SVG produces a different art style every single time.

**craft-spots solves all three at once:**

| Pillar | What you get |
| --- | --- |
| **1. Deterministic 6-Style Engine (`src/engine.js`)** | Pass **one brand accent hex** (e.g. `#2563EB`) and a `variant`. The engine derives Light &amp; Dark CSS tokens, surface metadata (`getStyleMeta`), scoped micro-motion keyframes, and `prefers-reduced-motion` fallbacks automatically. |
| **2. Visual Self-Check Agent Skill** | `SKILL.md` + `PROMPT.md` + `scripts/check.mjs` renders AI-drawn spots in **headless Chrome** across all 6 styles (**648/648 verified**), measuring safe zones, balance, light/dark pixel contrast, `120×90` legibility, and duplicate hashes. |
| **3. 108 Open-Source Spots + Interactive Gallery** | 10 categories (Empty States, Search, AI &amp; Agents, Errors, Success, Security, Files, Team, Analytics, Developer) ready for **React, Vue, Svelte, Web Components &amp; static SVG**. |

<br />

## Proof: Drawn Blind From `SKILL.md` + `PROMPT.md`

These 6 new UI scenarios (`onboarding-welcome`, `cookie-preferences`, `ai-translation`, `empty-trash`, `referral-gift`, `theme-switcher`) were drawn in a fresh pass following only `SKILL.md` and `PROMPT.md`, then verified side-by-side against existing reference spots with `node scripts/check.mjs --all-variants` (**648/648 pass**, **108/108 unique**):

![Agent Skill blind-test comparison](assets/skill-blind.png)

<br />

![Light and Dark mode comparison](assets/hero-dark-light.png)

---

## Install the Agent Skill (Claude Code / Codex / Cursor)

Paste this prompt directly into your coding agent:

> Install the `craft-spots` agent skill from `https://github.com/averycraftlab/craft-spots` (`SKILL.md` + `PROMPT.md` + `scripts/check.mjs`). Whenever I ask for an empty state, onboarding, or feature spot illustration, follow `PROMPT.md`, compose it with `src/primitives.js`, and verify it across all 6 styles with `node scripts/check.mjs --all-variants --only <new-id> --with ai-thinking,empty-inbox` until 100% pass.

Or run directly from GitHub without a global install:

```bash
npx -y github:averycraftlab/craft-spots
```

---

## Quick Usage

### React

```tsx
import { AiThinking, EmptyInbox, CraftSpot } from "craft-spots/packages/react";

export function EmptyState() {
  return (
    <EmptyInbox
      accent="#2563EB"
      variant="saas-lofi-duotone" // "saas-lofi-duotone" | "notion-ink" | "linear-micro-ui" | "isometric-vector" | "anthropic-warm" | "monochrome-glass"
      theme="auto"                // "light" | "dark" | "auto"
      trigger="hover"             // "hover" | "always" | "auto" | "none"
    />
  );
}
```

### Vue 3

```vue
<script setup>
import { CraftSpot } from "craft-spots/packages/vue";
</script>

<template>
  <CraftSpot name="rocket-launch" variant="linear-micro-ui" accent="#6366F1" theme="dark" trigger="hover" />
</template>
```

### Svelte 5

```svelte
<script>
  import { CraftSpot } from "craft-spots/packages/svelte";
</script>

<CraftSpot name="agent-workflow" variant="anthropic-warm" accent="#D97757" theme="auto" trigger="always" />
```

### Zero-Build Web Component (CDN)

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/averycraftlab/craft-spots@main/packages/core/web-component.js"></script>

<craft-spot name="ai-thinking" variant="monochrome-glass" accent="#2563EB" theme="dark" trigger="hover"></craft-spot>
```

### Static SVGs

All 108 illustrations are pre-exported in both themes under `packages/static/light/` and `packages/static/dark/`, or re-exported in any of the 6 styles with your brand color:

```bash
node scripts/export.mjs --variant notion-ink --accent "#2563EB"
# Or export all 6 styles at once:
node scripts/export.mjs --all-variants --accent "#2563EB"
```

---

## 108 Illustrations Across 10 Categories

Browse, search, switch all 6 styles, recolor, toggle Light/Dark, and export SVG or 2× PNG at **[averycraftlab.github.io/craft-spots](https://averycraftlab.github.io/craft-spots/)**:

- **Empty States (15)**: `empty-inbox`, `no-messages`, `empty-folder`, `no-projects`, `empty-cart`, `no-notifications`, `empty-calendar`, `no-bookmarks`, `empty-activity`, `no-comments`, `empty-table`, `no-uploads`, `empty-workspace`, `no-tags`, `empty-trash`
- **Search &amp; Discovery (10)**: `no-results`, `empty-filter`, `lost-compass`, `global-search`, `command-palette`, `explore-map`, `broken-filter`, `saved-searches`, `radar-scan`, `trending-empty`
- **AI &amp; Agents (13)**: `ai-thinking`, `prompt-composer`, `agent-workflow`, `context-window`, `knowledge-base`, `code-generation`, `voice-assistant`, `vision-scan`, `model-training`, `memory-graph`, `tool-calling`, `safety-guard`, `ai-translation`
- **Errors &amp; Status (10)**: `error-404`, `error-500`, `offline-network`, `maintenance-mode`, `request-timeout`, `access-denied`, `rate-limited`, `broken-link`, `sync-conflict`, `deprecated-notice`
- **Success &amp; Milestones (11)**: `task-complete`, `rocket-launch`, `milestone-trophy`, `payment-success`, `account-verified`, `deploy-live`, `inbox-zero`, `streak-flame`, `celebration-burst`, `export-ready`, `onboarding-welcome`
- **Auth &amp; Security (11)**: `login-key`, `two-factor-shield`, `passkey-bio`, `locked-vault`, `api-token`, `encrypted-cloud`, `audit-log`, `privacy-mask`, `session-expired`, `sso-handshake`, `cookie-preferences`
- **Files &amp; Media (10)**: `drag-drop-upload`, `cloud-sync`, `document-draft`, `pdf-export`, `image-gallery`, `video-render`, `archive-zip`, `version-diff`, `markdown-notes`, `audio-waveform`
- **Team &amp; Collaboration (11)**: `invite-team`, `shared-workspace`, `live-comments`, `code-review`, `handoff-relay`, `video-meeting`, `role-permissions`, `org-chart`, `mention-bell`, `feedback-board`, `referral-gift`
- **Analytics &amp; Billing (8)**: `revenue-chart`, `usage-meter`, `upgrade-crown`, `invoice-receipt`, `plan-compare`, `funnel-drop`, `live-metrics`, `quota-warning`
- **Developer &amp; DevOps (9)**: `webhook-plug`, `terminal-cli`, `git-branch`, `api-endpoints`, `database-cluster`, `ci-pipeline`, `plugin-store`, `sdk-package`, `theme-switcher`

---

## Headless-Chrome Quantitative Visual QA

Every illustration in `craft-spots` passes automated verification in real Chromium across all 6 styles (**648/648**):

```bash
# Verify all 108 spots × 6 styles (648 combinations)
npm run check:all

# Verify a single style
node scripts/check.mjs --variant notion-ink

# Verify a newly drawn illustration side-by-side with reference spots
node scripts/check.mjs --all-variants --only my-new-spot --with ai-thinking,empty-inbox
```

---

## License

MIT © [Avery Craft Lab](https://github.com/averycraftlab)

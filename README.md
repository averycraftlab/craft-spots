<div align="center">

# craft-spots

**An agent skill that draws animated UI spot illustrations in 4 switchable studio styles — 108 open-source spots × 4 styles = 432 ready-to-use empty states &amp; feature spots.**

[![CI](https://github.com/averycraftlab/craft-spots/actions/workflows/ci.yml/badge.svg)](https://github.com/averycraftlab/craft-spots/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Illustrations](https://img.shields.io/badge/spots-108%20%C3%97%204%20styles%20(432)-6366F1.svg)](https://averycraftlab.github.io/craft-spots/)
[![Live Gallery](https://img.shields.io/badge/gallery-live%20demo-10B981.svg)](https://averycraftlab.github.io/craft-spots/)

[Live Interactive Gallery](https://averycraftlab.github.io/craft-spots/) · [简体中文](README.zh-CN.md) · [Agent Skill (`SKILL.md`)](SKILL.md) · [Design Grammar (`PROMPT.md`)](PROMPT.md)

<br />

![craft-spots animated hero grid](assets/hero-grid.gif)

</div>

---

## One Illustration, 4 Switchable Studio Styles

Every single one of the **108 illustrations** switches live across **4 art-directed styles** via `variant="layered" | "duotone" | "glass" | "editorial"` — giving you **432 ready-to-use animated spots** from one brand accent color:

![craft-spots 4 switchable studio styles showcase](assets/style-showcase.png)

---

## Why craft-spots?

Most SaaS &amp; AI apps need crisp empty states, onboarding spots, and error illustrations — but legacy free packs look dated, paid packs clash across pages, and asking an AI to draw raw SVG produces a different art style every single time.

**craft-spots solves all three at once:**

| Pillar | What you get |
| --- | --- |
| **1. Deterministic Engine (`src/engine.js`)** | Pass **one brand accent hex** (e.g. `#6366F1`). The engine derives balanced Light &amp; Dark CSS tokens, scoped micro-motion keyframes, and `prefers-reduced-motion` fallbacks automatically. |
| **2. Visual Self-Check Agent Skill** | `SKILL.md` + `PROMPT.md` + `scripts/check.mjs` renders new AI-drawn spots in **headless Chrome**, measures bounding-box safe zones, balance, light/dark pixel contrast, 120×90 legibility, and duplicate hashes until **100% pass**. |
| **3. 108 Open-Source Spots + Interactive Gallery** | 10 categories (Empty States, Search, AI &amp; Agents, Errors, Success, Security, Files, Team, Analytics, Developer) ready for **React, Vue, Svelte, Web Components &amp; static SVG**. |

<br />

## Proof: Drawn Blind From `SKILL.md` + `PROMPT.md`

These 6 new UI scenarios (`onboarding-welcome`, `cookie-preferences`, `ai-translation`, `empty-trash`, `referral-gift`, `theme-switcher`) were drawn in a fresh pass following only `SKILL.md` and `PROMPT.md`, then verified side-by-side against existing reference spots with `node scripts/check.mjs` (**9/9 pass**, **108/108 unique**):

![Agent Skill blind-test comparison](assets/skill-blind.png)

<br />

![Light and Dark mode single-accent adaptation](assets/hero-dark-light.png)

---

## Install the Agent Skill (Claude Code / Codex / Cursor)

Paste this prompt directly into your coding agent:

> Install the `craft-spots` agent skill from `https://github.com/averycraftlab/craft-spots` (`SKILL.md` + `PROMPT.md` + `scripts/check.mjs`). Whenever I ask for an empty state, onboarding, or feature spot illustration, follow `PROMPT.md`, compose it with `src/primitives.js`, and verify it with `node scripts/check.mjs --only <new-id> --with ai-thinking,empty-inbox` until 100% pass.

Or install via the Agent Skills CLI:

```bash
npx skills add averycraftlab/craft-spots
```

---

## Quick Usage

### React

```tsx
import { AiThinking, EmptyInbox, CraftSpot } from "craft-spots/packages/react";

export function EmptyState() {
  return (
    <EmptyInbox
      accent="#6366F1"
      variant="layered" // "layered" | "duotone" | "glass" | "editorial"
      theme="auto"      // "light" | "dark" | "auto"
      trigger="hover"   // "hover" | "always" | "auto" | "none"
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
  <CraftSpot name="rocket-launch" variant="glass" accent="#F43F5E" theme="auto" trigger="hover" />
</template>
```

### Svelte 5

```svelte
<script>
  import { CraftSpot } from "craft-spots/packages/svelte";
</script>

<CraftSpot name="agent-workflow" variant="duotone" accent="#8B5CF6" theme="auto" trigger="always" />
```

### Zero-Build Web Component (CDN)

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/averycraftlab/craft-spots@main/packages/core/web-component.js"></script>

<craft-spot name="ai-thinking" variant="layered" accent="#10B981" theme="auto" trigger="hover"></craft-spot>
```

### Static SVGs

All 108 illustrations are pre-exported in both themes under `packages/static/light/` and `packages/static/dark/`, or re-exported with your brand color in one command:

```bash
node scripts/export.mjs --accent "#10B981"
```

---

## 108 Illustrations Across 10 Categories

Browse, search, recolor, toggle Light/Dark, and export SVG or 2× PNG at **[averycraftlab.github.io/craft-spots](https://averycraftlab.github.io/craft-spots/)**:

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

Every illustration in `craft-spots` passes automated verification in real Chromium:

```bash
# Verify all 108 illustrations + generate light/dark contact sheets
npm run check

# Verify a newly drawn illustration side-by-side with reference spots
node scripts/check.mjs --only my-new-spot --with ai-thinking,empty-inbox
```

Checked automatically:
- Zero runtime/console/SVG errors
- Zero duplicate geometry hashes across the full library
- Bounding-box safe zone compliance (`0..240 × 0..180`) &amp; visual center balance
- Pixel visibility in Light mode, Dark mode, and `120×90` small size
- Active CSS micro-motion keyframes verified via `getComputedStyle`

---

## License

MIT © [Avery Craft Lab](https://github.com/averycraftlab)

<div align="center">

# craft-spots

**Animated UI spot illustrations for empty states, onboarding, errors, and feature moments — 108 spots × 6 SVG-native styles, ready to drop into a product.**

[![CI](https://github.com/averycraftlab/craft-spots/actions/workflows/ci.yml/badge.svg)](https://github.com/averycraftlab/craft-spots/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Illustrations](https://img.shields.io/badge/spots-108%20%C3%97%206%20styles%20(648)-2563EB.svg)](https://averycraftlab.github.io/craft-spots/)
[![Live Gallery](https://img.shields.io/badge/gallery-live%20demo-10B981.svg)](https://averycraftlab.github.io/craft-spots/)

[Live Gallery](https://averycraftlab.github.io/craft-spots/) · [简体中文](README.zh-CN.md) · [Agent Skill](SKILL.md) · [Design Grammar](PROMPT.md)

<br />

![craft-spots animated hero grid cycling all 6 SVG-native styles](assets/hero-grid.gif)

![craft-spots 6 SVG-native styles showcase](docs/assets/style-showcase.png)

</div>

Browse, recolor, copy SVG, and download a style pack at **[averycraftlab.github.io/craft-spots](https://averycraftlab.github.io/craft-spots/)**. Each illustration also has its own page, for example **[empty-inbox](https://averycraftlab.github.io/craft-spots/spots/empty-inbox.html)**. Place any spot into a product empty state at **[playground.html](https://averycraftlab.github.io/craft-spots/playground.html)**, or open the three-up demo at **[example.html](https://averycraftlab.github.io/craft-spots/example.html)**. The gallery, playground, and example page can download an animated GIF, and the playground and example page export the composed empty state.

## Install the Agent Skill

```bash
npx skills add averycraftlab/craft-spots
```

The skill draws more spots in the same six styles when the library does not already have the scene you need.

## Use a spot in your app

Packages are not on npm yet. Install from GitHub:

```bash
npm install github:averycraftlab/craft-spots
```

```tsx
import { EmptyInbox } from "craft-spots/react";

export function InboxEmpty() {
  return (
    <div className="empty" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: "32px 16px", background: "transparent", color: "#0f172a", fontFamily: "Inter, system-ui, sans-serif" }}>
      <EmptyInbox accent="#2563EB" variant="saas-lofi-duotone" theme="auto" trigger="hover" />
      <h2 style={{ margin: "12px 0 8px", fontSize: "22px", letterSpacing: "-0.02em", color: "#0f172a" }}>No messages yet</h2>
      <p style={{ margin: "0 0 16px", maxWidth: "320px", lineHeight: "1.5", color: "#64748b" }}>When a teammate writes in, the thread will land here.</p>
      <button type="button" style={{ background: "#2563EB", color: "#fff", border: "0", borderRadius: "8px", padding: "8px 14px", fontWeight: "600", cursor: "pointer" }}>Compose message</button>
    </div>
  );
}
```

No bundler? Export one SVG, or load the web component:

```bash
npx -y github:averycraftlab/craft-spots svg empty-inbox --variant notion-ink --theme light --accent "#E11D48" --out empty-inbox.svg
```

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/averycraftlab/craft-spots@main/packages/core/web-component.js"></script>

<div class="empty" style="
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 32px 16px;
  background: transparent;
  color: #0f172a;
  font-family: Inter, system-ui, sans-serif;
">
  <craft-spot
    name="empty-inbox"
    accent="#2563EB"
    variant="notion-ink"
    theme="auto"
    trigger="hover"
  ></craft-spot>
  <h2 style="
    margin: 12px 0 8px;
    font-size: 22px;
    letter-spacing: -0.02em;
    color: #0f172a;
  ">No messages yet</h2>
  <p style="
    margin: 0 0 16px;
    max-width: 320px;
    line-height: 1.5;
    color: #64748b;
  ">When a teammate writes in, the thread will land here.</p>
  <button type="button" style="
    background: #2563EB;
    color: #fff;
    border: 0;
    border-radius: 8px;
    padding: 8px 14px;
    font-weight: 600;
    cursor: pointer;
  ">Compose message</button>
</div>
```

SaaS and AI apps keep hitting the same wall: empty inboxes, 404s, and first-run screens need a spot illustration, free packs look dated, paid packs clash from page to page, and asking a model to draw raw SVG invents a new art style every time. craft-spots ships a ready library you can paste into an empty state today, plus a deterministic engine and visual self-check skill when you need a matching illustration that is not in the set.

### Vue 3

```vue
<script setup>
// npm install github:averycraftlab/craft-spots
import { CraftSpot } from "craft-spots/vue";
</script>

<template>
  <div class="empty" style="
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 32px 16px;
    background: #0A0B10;
    color: #f8fafc;
    font-family: Inter, system-ui, sans-serif;
  ">
    <CraftSpot
      name="rocket-launch"
      accent="#6366F1"
      variant="linear-micro-ui"
      theme="dark"
      trigger="hover"
    />
    <h2 style="
      margin: 12px 0 8px;
      font-size: 22px;
      letter-spacing: -0.02em;
      color: #f8fafc;
    ">You are live</h2>
    <p style="
      margin: 0 0 16px;
      max-width: 320px;
      line-height: 1.5;
      color: #94a3b8;
    ">The project is published and ready to share.</p>
    <button type="button" style="
      background: #6366F1;
      color: #fff;
      border: 0;
      border-radius: 8px;
      padding: 8px 14px;
      font-weight: 600;
      cursor: pointer;
    ">View project</button>
  </div>
</template>
```

### Svelte 5

```svelte
<script>
  // npm install github:averycraftlab/craft-spots
  import { CraftSpot } from "craft-spots/svelte";
</script>

<div class="empty" style="
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 32px 16px;
  background: transparent;
  color: #0f172a;
  font-family: Inter, system-ui, sans-serif;
">
  <CraftSpot
    name="agent-workflow"
    accent="#D97757"
    variant="anthropic-warm"
    theme="auto"
    trigger="always"
  />
  <h2 style="
    margin: 12px 0 8px;
    font-size: 22px;
    letter-spacing: -0.02em;
    color: #0f172a;
  ">No workflow yet</h2>
  <p style="
    margin: 0 0 16px;
    max-width: 320px;
    line-height: 1.5;
    color: #64748b;
  ">Connect a few steps so the agent can run the task for you.</p>
  <button type="button" style="
    background: #D97757;
    color: #fff;
    border: 0;
    border-radius: 8px;
    padding: 8px 14px;
    font-weight: 600;
    cursor: pointer;
  ">Build workflow</button>
</div>
```

### CLI

```bash
npx -y github:averycraftlab/craft-spots list --category empty
npx -y github:averycraftlab/craft-spots search 收件箱
npx -y github:averycraftlab/craft-spots svg error-404 --variant linear-micro-ui --theme dark
npx -y github:averycraftlab/craft-spots gif empty-inbox --variant linear-micro-ui --out empty-inbox.gif
npx -y github:averycraftlab/craft-spots gif empty-inbox --empty-state --out empty-inbox-empty.gif
```

### Download and recolor

Copy or download a recolored SVG from the [gallery](https://averycraftlab.github.io/craft-spots/), or grab a full style pack (108 spots × light and dark):

- [SaaS Lo-Fi Duotone](https://averycraftlab.github.io/craft-spots/downloads/craft-spots-saas-lofi-duotone.zip)
- [Notion Ink](https://averycraftlab.github.io/craft-spots/downloads/craft-spots-notion-ink.zip)
- [Linear Micro-UI](https://averycraftlab.github.io/craft-spots/downloads/craft-spots-linear-micro-ui.zip)
- [Isometric Vector](https://averycraftlab.github.io/craft-spots/downloads/craft-spots-isometric-vector.zip)
- [Anthropic Warm](https://averycraftlab.github.io/craft-spots/downloads/craft-spots-anthropic-warm.zip)
- [Monochrome Glass](https://averycraftlab.github.io/craft-spots/downloads/craft-spots-monochrome-glass.zip)

The same files also live in [`packages/static/`](packages/static/). Pass `--accent` to recolor a single export:

```bash
npx -y github:averycraftlab/craft-spots svg empty-inbox --variant linear-micro-ui --theme dark --accent "#22C55E" --out empty-inbox.svg
npx -y github:averycraftlab/craft-spots gif empty-inbox --variant linear-micro-ui --theme dark --accent "#22C55E" --out empty-inbox.gif
```

---

## One illustration, 6 SVG-native styles

Every one of the **108 illustrations** switches with the `variant` prop. These 6 SVG-native styles are the complete set:

| `variant` | Style | Native surface | Inspired by | Visual grammar |
| --- | --- | --- | --- | --- |
| `saas-lofi-duotone` *(default)* | **SaaS Lo-Fi Duotone** | Light / Dark | Atlassian · B2B SaaS | Neutral slate borders, soft card shadow, brand color on focal badges |
| `notion-ink` | **Notion Ink** | Light / Dark | Notion · Dropbox Editorial | Warm archival paper, confident black ink, solid directional shadow |
| `linear-micro-ui` | **Linear Micro-UI** | Dark | Linear · Vercel · Raycast | Lifted dark cards, precision grid, specular edges, single-point accent glow |
| `isometric-vector` | **Isometric Vector** | Light / Dark | Stripe · Overflow · Tech Docs | Flat 3-step lit planes, 30° grid, hard offset shadow |
| `anthropic-warm` | **Anthropic Warm** | Light / Dark | Anthropic · Claude Editorial | Warm parchment, espresso ink, terracotta focus |
| `monochrome-glass` | **Monochrome Glass** | Dark | Apple VisionOS · macOS | Smoked obsidian, silver-frosted glass, 1px white chamfer rim |

Pass one brand accent hex. The engine derives light and dark tokens, scoped micro-motion, and `prefers-reduced-motion` fallbacks.

---

## Draw a matching spot with the Agent Skill

When the library does not have the scene you need, install the skill and keep the same geometry, tokens, and visual QA.

```bash
npx skills add averycraftlab/craft-spots
```

That copies `SKILL.md`, `PROMPT.md`, the engine, and the visual self-check into your agent's skills folder. Restart the agent after install.

If you prefer a manual clone:

**Claude Code**

```bash
git clone https://github.com/averycraftlab/craft-spots.git ~/.claude/skills/craft-spots
```

**Codex**

```bash
git clone https://github.com/averycraftlab/craft-spots.git ~/.agents/skills/craft-spots
```

**Cursor / other agents** — clone the repo and follow [`SKILL.md`](SKILL.md) + [`PROMPT.md`](PROMPT.md).

Or paste this into your coding agent:

> Install the `craft-spots` agent skill from `https://github.com/averycraftlab/craft-spots` (`SKILL.md` + `PROMPT.md` + `scripts/check.mjs`). Whenever I ask for an empty state, onboarding, or feature spot illustration, follow `PROMPT.md`, compose it with `src/primitives.js`, and verify it across all 6 styles with `node scripts/check.mjs --all-variants --only <new-id> --with ai-thinking,empty-inbox` until 100% pass.

The same skill keeps a new drawing inside a real empty state, in the approved styles:

![Empty Inbox sitting in a product empty state, with spots in the six approved styles](docs/og.png)

![Light and Dark mode comparison](assets/hero-dark-light.png)

---

## 108 illustrations across 10 categories

- **Empty States (15)**: `empty-inbox`, `no-messages`, `empty-folder`, `no-projects`, `empty-cart`, `no-notifications`, `empty-calendar`, `no-bookmarks`, `empty-activity`, `no-comments`, `empty-table`, `no-uploads`, `empty-workspace`, `no-tags`, `empty-trash`
- **Search & Discovery (10)**: `no-results`, `empty-filter`, `lost-compass`, `global-search`, `command-palette`, `explore-map`, `broken-filter`, `saved-searches`, `radar-scan`, `trending-empty`
- **AI & Agents (13)**: `ai-thinking`, `prompt-composer`, `agent-workflow`, `context-window`, `knowledge-base`, `code-generation`, `voice-assistant`, `vision-scan`, `model-training`, `memory-graph`, `tool-calling`, `safety-guard`, `ai-translation`
- **Errors & Status (10)**: `error-404`, `error-500`, `offline-network`, `maintenance-mode`, `request-timeout`, `access-denied`, `rate-limited`, `broken-link`, `sync-conflict`, `deprecated-notice`
- **Success & Milestones (11)**: `task-complete`, `rocket-launch`, `milestone-trophy`, `payment-success`, `account-verified`, `deploy-live`, `inbox-zero`, `streak-flame`, `celebration-burst`, `export-ready`, `onboarding-welcome`
- **Auth & Security (11)**: `login-key`, `two-factor-shield`, `passkey-bio`, `locked-vault`, `api-token`, `encrypted-cloud`, `audit-log`, `privacy-mask`, `session-expired`, `sso-handshake`, `cookie-preferences`
- **Files & Media (10)**: `drag-drop-upload`, `cloud-sync`, `document-draft`, `pdf-export`, `image-gallery`, `video-render`, `archive-zip`, `version-diff`, `markdown-notes`, `audio-waveform`
- **Team & Collaboration (11)**: `invite-team`, `shared-workspace`, `live-comments`, `code-review`, `handoff-relay`, `video-meeting`, `role-permissions`, `org-chart`, `mention-bell`, `feedback-board`, `referral-gift`
- **Analytics & Billing (8)**: `revenue-chart`, `usage-meter`, `upgrade-crown`, `invoice-receipt`, `plan-compare`, `funnel-drop`, `live-metrics`, `quota-warning`
- **Developer & DevOps (9)**: `webhook-plug`, `terminal-cli`, `git-branch`, `api-endpoints`, `database-cluster`, `ci-pipeline`, `plugin-store`, `sdk-package`, `theme-switcher`

---

## Visual QA

Every illustration is checked in headless Chromium across all 6 styles (**648/648**):

```bash
npm run check:all
node scripts/check.mjs --variant notion-ink
node scripts/check.mjs --all-variants --only my-new-spot --with ai-thinking,empty-inbox
```

## License

MIT © [Avery Craft Lab](https://github.com/averycraftlab)

<div align="center">

# craft-spots

**给空状态、新手引导、报错页和功能节点用的动态 UI 场景插画 — 108 张插画 × 6 套纯 SVG 画风，可直接放进产品。**

[![CI](https://github.com/averycraftlab/craft-spots/actions/workflows/ci.yml/badge.svg)](https://github.com/averycraftlab/craft-spots/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![插画数量](https://img.shields.io/badge/spots-108%20%C3%97%206%20大厂画风%20(648)-2563EB.svg)](https://averycraftlab.github.io/craft-spots/)
[![在线选图官网](https://img.shields.io/badge/官网-在线实时改色选图-10B981.svg)](https://averycraftlab.github.io/craft-spots/)

[在线交互式选图官网](https://averycraftlab.github.io/craft-spots/) · [English](README.md) · [Agent Skill (`SKILL.md`)](SKILL.md) · [视觉硬规则 (`PROMPT.md`)](PROMPT.md)

<br />

![craft-spots 六套纯 SVG 画风动态预览](assets/hero-grid.gif)

![craft-spots 6 套画风对比展示](docs/assets/style-showcase.png)

</div>

在 **[averycraftlab.github.io/craft-spots](https://averycraftlab.github.io/craft-spots/)** 里可以搜索、换色、复制 SVG、下载当前画风。每张插画也有独立页面，例如 **[empty-inbox](https://averycraftlab.github.io/craft-spots/spots/empty-inbox.html)**。任意一张都可以放进产品空状态里试用，并复制能直接运行的 HTML 页面：**[playground.html](https://averycraftlab.github.io/craft-spots/playground.html)**。三栏示例在 **[example.html](https://averycraftlab.github.io/craft-spots/example.html)**。官网、试用页和示例页都可以下载动态 GIF；试用页和示例页导出的是完整空状态。

## 安装 Agent Skill

```bash
npx skills add averycraftlab/craft-spots
```

这套 Skill 会按同样的六种画风继续补画插画。

## 在应用里使用

目前还没有发布到 npm，请从 GitHub 安装：

```bash
npm install github:averycraftlab/craft-spots
```

```tsx
import { EmptyInbox } from "craft-spots/react";

export function InboxEmpty() {
  return (
    <div className="empty" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: "32px 16px", background: "transparent", color: "#0f172a", fontFamily: "Inter, system-ui, sans-serif" }}>
      <EmptyInbox accent="#2563EB" variant="saas-lofi-duotone" theme="auto" trigger="hover" />
      <h2 style={{ margin: "12px 0 8px", fontSize: "22px", letterSpacing: "-0.02em", color: "#0f172a" }}>还没有消息</h2>
      <p style={{ margin: "0 0 16px", maxWidth: "320px", lineHeight: "1.5", color: "#64748b" }}>同事发来的会话会出现在这里。</p>
      <button type="button" style={{ background: "#2563EB", color: "#fff", border: "0", borderRadius: "8px", padding: "8px 14px", fontWeight: "600", cursor: "pointer" }}>写消息</button>
    </div>
  );
}
```

没有构建步骤时，可以导出单张 SVG，或使用 Web Component：

```bash
npx -y github:averycraftlab/craft-spots svg empty-inbox --variant notion-ink --theme light --accent "#E11D48" --out empty-inbox.svg
npx -y github:averycraftlab/craft-spots gif empty-inbox --variant linear-micro-ui --out empty-inbox.gif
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
  ">还没有消息</h2>
  <p style="
    margin: 0 0 16px;
    max-width: 320px;
    line-height: 1.5;
    color: #64748b;
  ">同事发来的内容会出现在这里。</p>
  <button type="button" style="
    background: #2563EB;
    color: #fff;
    border: 0;
    border-radius: 8px;
    padding: 8px 14px;
    font-weight: 600;
    cursor: pointer;
  ">写消息</button>
</div>
```

空收件箱、404、首次进入页都需要一张场景插画。免费素材风格旧，付费素材跨页打架，让模型直接画 SVG 又几乎每次都换一种画风。craft-spots 先提供一套能立刻贴进空状态的成品库；缺图时，再用固定引擎和视觉自检 Skill 按同一套规则补画。

### 下载与换色

在 [在线画廊](https://averycraftlab.github.io/craft-spots/) 里复制或下载换色后的 SVG，或直接下载整套画风包（108 张 × 浅色 / 深色）：

- [现代低保真双色](https://averycraftlab.github.io/craft-spots/downloads/craft-spots-saas-lofi-duotone.zip)
- [极简单色钢笔](https://averycraftlab.github.io/craft-spots/downloads/craft-spots-notion-ink.zip)
- [精密暗色微 UI](https://averycraftlab.github.io/craft-spots/downloads/craft-spots-linear-micro-ui.zip)
- [建筑感等距矢量](https://averycraftlab.github.io/craft-spots/downloads/craft-spots-isometric-vector.zip)
- [暖纸人文编辑](https://averycraftlab.github.io/craft-spots/downloads/craft-spots-anthropic-warm.zip)
- [克制单色磨砂玻璃](https://averycraftlab.github.io/craft-spots/downloads/craft-spots-monochrome-glass.zip)

同样的文件也在 [`packages/static/`](packages/static/)。单张导出时加上 `--accent` 即可换成品牌色：

```bash
npx -y github:averycraftlab/craft-spots svg empty-inbox --variant linear-micro-ui --theme dark --accent "#22C55E" --out empty-inbox.svg
npx -y github:averycraftlab/craft-spots gif empty-inbox --variant linear-micro-ui --theme dark --accent "#22C55E" --out empty-inbox.gif
npx -y github:averycraftlab/craft-spots gif empty-inbox --empty-state --out empty-inbox-empty.gif
```

---

## 同一张插画，6 套纯 SVG 画风

全部 **108 张**插画都通过 `variant` 切换。当前完整画风就是下面这 6 套：

| `variant` | 画风 | 适配背景 | 参考 | 视觉特征 |
| --- | --- | --- | --- | --- |
| `saas-lofi-duotone` *(默认)* | **现代低保真双色** | 浅色 / 深色 | Atlassian · B2B SaaS | 中性冷灰外框、柔和卡片阴影，品牌色集中在焦点徽章 |
| `notion-ink` | **极简单色钢笔** | 浅色 / 深色 | Notion · Dropbox Editorial | 暖白档案纸、黑色墨线、实色投影 |
| `linear-micro-ui` | **精密暗色微 UI** | 深色原生 | Linear · Vercel · Raycast | 抬升暗面卡片、精密网格、克制单点微光 |
| `isometric-vector` | **建筑感等距矢量** | 浅色 / 深色 | Stripe · Overflow | 三阶平涂面、30° 网格、硬切偏移阴影 |
| `anthropic-warm` | **暖纸人文编辑** | 浅色 / 深色 | Anthropic · Claude | 暖羊皮纸、咖啡炭黑线、陶土色焦点 |
| `monochrome-glass` | **克制单色磨砂玻璃** | 深色原生 | Apple VisionOS · macOS | 烟熏暗底、银灰磨砂、1px 白色倒角高光 |

---

## 用 Agent Skill 补画同风格插画

```bash
npx skills add averycraftlab/craft-spots
```

这条命令会把 `SKILL.md`、`PROMPT.md`、渲染引擎和视觉自检复制到智能体的 skills 目录。安装后请重启智能体。

如果更想手动克隆：

**Claude Code**

```bash
git clone https://github.com/averycraftlab/craft-spots.git ~/.claude/skills/craft-spots
```

**Codex**

```bash
git clone https://github.com/averycraftlab/craft-spots.git ~/.agents/skills/craft-spots
```

也可以把下面这段话发给 Claude Code、Codex 或 Cursor：

> 请从 `https://github.com/averycraftlab/craft-spots` 加载 `craft-spots` Agent Skill（`SKILL.md` + `PROMPT.md` + `scripts/check.mjs`）。以后我需要空状态、新手引导或功能场景插画时，请严格按 `PROMPT.md` 的几何与色彩规范，使用 `src/primitives.js` 组合绘制，并运行 `node scripts/check.mjs --all-variants --only <新插画id> --with ai-thinking,empty-inbox` 直到 6 套画风 100% 通过。

同一套 Skill 画出来的插画，会落在真实空状态里，并保持这 6 套已定画风：

![空收件箱放进产品空状态，旁边是 6 套已定画风的插画](docs/og.png)

---

## 开源协议

MIT © [Avery Craft Lab](https://github.com/averycraftlab)

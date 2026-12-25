<div align="center">

# craft-spots

**支持 6 套国际大厂纯 SVG 画风实时切换的开源动态 UI 场景插画库 — 108 张原创插画 × 6 套大厂画风 = 648 款即拿即用成品，附带无头 Chrome 量化自检 Agent Skill。**

[![CI](https://github.com/averycraftlab/craft-spots/actions/workflows/ci.yml/badge.svg)](https://github.com/averycraftlab/craft-spots/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![插画数量](https://img.shields.io/badge/spots-108%20%C3%97%206%20大厂画风%20(648)-2563EB.svg)](https://averycraftlab.github.io/craft-spots/)
[![在线选图官网](https://img.shields.io/badge/官网-在线实时改色选图-10B981.svg)](https://averycraftlab.github.io/craft-spots/)

[在线交互式选图官网](https://averycraftlab.github.io/craft-spots/) · [English](README.md) · [Agent Skill (`SKILL.md`)](SKILL.md) · [视觉硬规则 (`PROMPT.md`)](PROMPT.md)

<br />

![craft-spots 动态画廊预览](assets/hero-grid.gif)

</div>

---

## 同一张插画，6 套国际大厂纯 SVG 画风一键切换

全部 **108 张场景插画**原生支持通过 `variant` 属性在 **6 套大厂验证过的纯矢量 SVG 画风**间一键切换（共 **648 款**动态插画成品），彻底告别生硬滤镜和假 3D：

![craft-spots 6 套大厂画风对比展示](docs/assets/style-showcase.png)

| `variant` | 画风 | 适配背景 | 参考大厂 | 视觉特征 |
| --- | --- | --- | --- | --- |
| `saas-lofi-duotone` *(默认)* | **现代低保真双色** | 浅色 / 深色 | Atlassian · B2B SaaS | 中性冷灰外框（`#CBD5E1`）+ 柔和卡片阴影，品牌主色克制聚焦于徽章 |
| `notion-ink` | **极简单色钢笔** | 浅色 / 深色 | Notion · Dropbox Editorial | 暖白档案纸底（`#FDFCFA`）、自信 `1.85px` 黑墨线、锐利实黑投影 |
| `linear-micro-ui` | **精密暗色微 UI** | 深色原生 | Linear · Vercel · Raycast | 深邃黑曜石底（`#0A0B10`）、抬升暗面卡片、精密网格与克制单点微光 |
| `isometric-vector` | **建筑感等距矢量** | 浅色 / 深色 | Stripe · Overflow | 干净三阶平涂面、`30°` 等距网格、硬切偏移阴影、零模糊渐变 |
| `anthropic-warm` | **暖纸人文编辑** | 浅色 / 深色 | Anthropic · Claude | 暖羊皮纸底（`#FAF8F5`）、暖沙色底托、咖啡炭黑线与暖陶土色焦点 |
| `monochrome-glass` | **克制单色磨砂玻璃** | 深色原生 | Apple VisionOS · macOS | 烟熏中性暗底、通透银灰磨砂渐变、锐利 `1px` 白色倒角高光、零霓虹杂色 |

---

## 一句话接入 Claude Code / Codex / Cursor

直接把下面这段话发给你的 AI 编程助手即可：

> 请从 `https://github.com/averycraftlab/craft-spots` 加载 `craft-spots` Agent Skill（`SKILL.md` + `PROMPT.md` + `scripts/check.mjs`）。以后我需要空状态、新手引导或功能场景插画时，请严格按 `PROMPT.md` 的几何与色彩规范，使用 `src/primitives.js` 组合绘制，并运行 `node scripts/check.mjs --all-variants --only <新插画id> --with ai-thinking,empty-inbox` 直到 6 套画风 100% 通过。

---

## 快速使用

- **在线实时选图、切换 6 套大厂画风、换品牌色、一键复制代码或下载 SVG / 2× PNG**：直接访问 **[averycraftlab.github.io/craft-spots](https://averycraftlab.github.io/craft-spots/)**
- **无需全局安装直接拉取**：
  ```bash
  npx -y github:averycraftlab/craft-spots
  ```
- **零构建 Web Component**：
  ```html
  <script type="module" src="https://cdn.jsdelivr.net/gh/averycraftlab/craft-spots@main/packages/core/web-component.js"></script>
  <craft-spot name="ai-thinking" variant="linear-micro-ui" accent="#6366F1" theme="dark" trigger="hover"></craft-spot>
  ```
- **按品牌主色批量导出静态 SVG**：
  ```bash
  node scripts/export.mjs --variant notion-ink --accent "#2563EB"
  # 或一次导出全部 6 套风格：
  node scripts/export.mjs --all-variants --accent "#2563EB"
  ```
- **运行全量无头 Chrome 量化视觉自检（108 × 6 = 648/648）**：
  ```bash
  npm run verify:all
  ```

---

## 开源协议

MIT © [Avery Craft Lab](https://github.com/averycraftlab)

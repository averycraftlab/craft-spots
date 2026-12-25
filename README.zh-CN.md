<div align="center">

# craft-spots

**支持 4 套工作室级画风实时切换的开源动态 UI 场景插画库 — 108 张原创插画 × 4 套画风 = 432 款即拿即用成品，附带无头 Chrome 量化自检 Agent Skill。**

[![CI](https://github.com/averycraftlab/craft-spots/actions/workflows/ci.yml/badge.svg)](https://github.com/averycraftlab/craft-spots/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![插画数量](https://img.shields.io/badge/spots-108%20%C3%97%204%20画风%20(432)-6366F1.svg)](https://averycraftlab.github.io/craft-spots/)
[![在线选图官网](https://img.shields.io/badge/官网-在线实时改色选图-10B981.svg)](https://averycraftlab.github.io/craft-spots/)

[在线交互式选图官网](https://averycraftlab.github.io/craft-spots/) · [English](README.md) · [Agent Skill (`SKILL.md`)](SKILL.md) · [视觉硬规则 (`PROMPT.md`)](PROMPT.md)

<br />

![craft-spots 动态画廊预览](assets/hero-grid.gif)

</div>

---

## 同一张插画，4 套工作室级画风一键切换

全部 **108 张场景插画**原生支持通过 `variant="layered" | "duotone" | "glass" | "editorial"` 在 **立体分层（默认）/ 现代双色 / 磨砂玻璃 / 极简线面** 4 套风格间无缝切换（共 **432 款**动态插画成品），全部从单个品牌主色自动推导浅深双主题：

![craft-spots 4 套画风对比展示](assets/style-showcase.png)

---

## 为什么做 craft-spots？

几乎每个 SaaS、AI 应用、管理后台和产品官网都需要空状态、AI 思考中、404 报错、支付成功、邀请团队等功能场景插画。但老牌免费库审美过时，付费库混拼不统一，直接让 AI 裸写 SVG 每次画风又完全漂移。

**craft-spots 用「三位一体」架构一次解决：**

| 核心模块 | 解决什么问题 |
| --- | --- |
| **1. 固定渲染与动效引擎（`src/engine.js`）** | 只需传入 **1 个品牌主色 Hex**（如 `#6366F1`），自动推导浅色/深色双主题 Token、独立作用域微动效 Keyframes，并自动尊重 `prefers-reduced-motion`。 |
| **2. 无头 Chrome 量化自检 Agent Skill** | `SKILL.md` + `PROMPT.md` + `scripts/check.mjs` 在真实无头 Chrome 中渲染浅色、深色、120×90 小图和动效帧，自动检测越界裁切、构图重心、深浅对比度与重复哈希，直到 **100% 通过**。 |
| **3. 108 张开源成品库 + 在线选图官网** | 覆盖空状态、搜索、AI 智能体、报错、成功反馈、安全认证、文件媒体、团队协作、数据计费、开发者工具 10 大类，原生支持 **React / Vue / Svelte / Web Component / 静态 SVG**。 |

<br />

## 盲测证明：仅凭 `SKILL.md` + `PROMPT.md` 续画 6 张全新插画

下面右侧 6 张全新场景（新手引导 `onboarding-welcome`、Cookie 偏好 `cookie-preferences`、AI 翻译 `ai-translation`、清空回收站 `empty-trash`、邀请有礼 `referral-gift`、深浅主题切换 `theme-switcher`）完全遵循 `SKILL.md` 与 `PROMPT.md` 绘制，并与左侧 3 张既有基准插画一起通过 `node scripts/check.mjs` 无头 Chrome 量化自检（**9/9 通过**，全库 **108/108 零重复**）：

![Agent Skill 盲测风格一致性对比](assets/skill-blind.png)

<br />

![浅色与深色双主题单主色自动适配](assets/hero-dark-light.png)

---

## 一句话接入 Claude Code / Codex / Cursor

直接把下面这段话发给你的 AI 编程助手即可：

> 请从 `https://github.com/averycraftlab/craft-spots` 加载 `craft-spots` Agent Skill（`SKILL.md` + `PROMPT.md` + `scripts/check.mjs`）。以后我需要空状态、新手引导或功能场景插画时，请严格按 `PROMPT.md` 的几何与色彩规范，使用 `src/primitives.js` 组合绘制，并运行 `node scripts/check.mjs --only <新插画id> --with ai-thinking,empty-inbox` 直到 100% 通过。

也可以使用 Agent Skills CLI 安装：

```bash
npx skills add averycraftlab/craft-spots
```

---

## 快速使用

- **在线实时选图、换品牌色、切深浅主题、一键复制代码或下载 SVG / 2× PNG**：直接访问 **[averycraftlab.github.io/craft-spots](https://averycraftlab.github.io/craft-spots/)**
- **零构建 Web Component**：
  ```html
  <script type="module" src="https://cdn.jsdelivr.net/gh/averycraftlab/craft-spots@main/packages/core/web-component.js"></script>
  <craft-spot name="ai-thinking" variant="layered" accent="#6366F1" theme="auto" trigger="hover"></craft-spot>
  ```
- **按品牌主色批量导出静态 SVG**：
  ```bash
  node scripts/export.mjs --accent "#10B981"
  ```
- **运行全量无头 Chrome 量化视觉自检（108/108）**：
  ```bash
  npm run verify:all
  ```

---

## 开源协议

MIT © [Avery Craft Lab](https://github.com/averycraftlab)

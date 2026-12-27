import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  spots,
  CATEGORIES,
  PALETTES,
  STYLES,
  DEFAULT_VARIANT,
  getStyleMeta,
  normalizeVariant,
  getSpot,
  renderSpot,
  renderSpotById,
  searchSpots,
  deriveTokens,
  buildSnippet,
  assertSnippetValid,
  getEmptyCopy,
} from "../src/index.js";
import { checkDistinctness } from "../scripts/measure.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const EXPECTED_VARIANTS = [
  "saas-lofi-duotone",
  "notion-ink",
  "linear-micro-ui",
  "isometric-vector",
  "anthropic-warm",
  "monochrome-glass",
];

test("library exposes 108 spots across 10 categories", () => {
  assert.equal(CATEGORIES.length, 10);
  assert.equal(spots.length, 108);
  const ids = new Set(spots.map((s) => s.id));
  assert.equal(ids.size, spots.length, "All spot IDs must be unique");
});

test("all 108 spots have unique SVG geometry hashes", () => {
  const res = checkDistinctness(spots, renderSpot);
  assert.equal(res.duplicates.length, 0, `Duplicates found: ${JSON.stringify(res.duplicates)}`);
  assert.equal(res.uniqueCount, spots.length);
});

test("every spot renders valid self-contained SVG in light, dark, and auto themes", () => {
  for (const spot of spots) {
    for (const theme of ["light", "dark", "auto"]) {
      const svg = renderSpot(spot, { accent: "#2563EB", theme, trigger: "hover" });
      assert.ok(svg.startsWith("<svg "), `${spot.id} must start with <svg`);
      assert.ok(svg.endsWith("</svg>"), `${spot.id} must end with </svg>`);
      assert.ok(svg.includes('viewBox="0 0 240 180"'), `${spot.id} must use 240x180 viewBox`);
      assert.ok(svg.includes("<title>"), `${spot.id} must have accessible <title>`);
      assert.ok(svg.includes("prefers-reduced-motion"), `${spot.id} must respect reduced motion`);
    }
  }
});

test("deriveTokens adapts dark-mode accent luminance and exposes surface metadata", () => {
  const darkSlate = deriveTokens("#1E293B", "saas-lofi-duotone");
  assert.notEqual(darkSlate.light["--cs-accent"], darkSlate.dark["--cs-accent"]);
  assert.equal(STYLES.length, 6);
  assert.deepEqual(
    STYLES.map((s) => s.id),
    EXPECTED_VARIANTS
  );
  assert.equal(getStyleMeta("linear-micro-ui").surface, "dark");
  assert.equal(getStyleMeta("monochrome-glass").surface, "dark");
  assert.equal(getStyleMeta("notion-ink").surface, "light");
  assert.equal(normalizeVariant("unknown-variant"), DEFAULT_VARIANT);
  const linearLight = deriveTokens("#2563EB", "linear-micro-ui");
  assert.equal(linearLight.light["--cs-ink"], linearLight.dark["--cs-ink"]);
  assert.equal(linearLight.light["--cs-ink"], "#F4F7FC");
});

test("searchSpots filters by English, Chinese, and category", () => {
  assert.ok(searchSpots("inbox").some((s) => s.id === "empty-inbox"));
  assert.ok(searchSpots("收件箱").some((s) => s.id === "empty-inbox"));
  assert.ok(searchSpots("", "ai").every((s) => s.category === "ai"));
  assert.equal(getSpot("non-existent-id"), null);
  assert.throws(() => renderSpotById("non-existent-id"));
});

test("searchSpots matches whole tokens instead of substrings inside other words", () => {
  const rateHits = searchSpots("rate").map((s) => s.id);
  assert.deepEqual(rateHits, ["rate-limited"]);
  assert.equal(searchSpots("generate").some((s) => s.id === "code-generation"), true);
  assert.equal(searchSpots("rate").some((s) => s.id === "prompt-composer"), false);
  assert.equal(searchSpots("rate").some((s) => s.id === "code-generation"), false);
  assert.equal(searchSpots("rate").some((s) => s.id === "celebration-burst"), false);
  assert.equal(searchSpots("rate").some((s) => s.id === "broken-link"), false);
  assert.equal(searchSpots("empty inbox")[0].id, "empty-inbox");
  const playground = fs.readFileSync(path.join(ROOT, "docs/playground.js"), "utf8");
  assert.match(playground, /!String\(state\.query \|\| ""\)\.trim\(\)/);
});

test("searchSpots keeps compound mail and box matches without restoring rate substrings", () => {
  const mailHits = searchSpots("mail").map((s) => s.id);
  assert.ok(mailHits.includes("empty-inbox"));
  assert.ok(mailHits.includes("payment-success"));
  assert.ok(mailHits.includes("login-key"));
  const boxHits = searchSpots("box").map((s) => s.id);
  assert.ok(boxHits.includes("empty-inbox"));
  assert.ok(boxHits.includes("inbox-zero"));
  assert.deepEqual(searchSpots("rate").map((s) => s.id), ["rate-limited"]);
  assert.equal(searchSpots("rate").some((s) => s.id === "prompt-composer"), false);
  assert.equal(searchSpots("rate").some((s) => s.id === "code-generation"), false);
  assert.equal(searchSpots("rate").some((s) => s.id === "celebration-burst"), false);
  assert.equal(searchSpots("rate").some((s) => s.id === "broken-link"), false);
  assert.ok(searchSpots("收件箱").some((s) => s.id === "empty-inbox"));
  assert.ok(searchSpots("邮件").some((s) => s.id === "empty-inbox"));
});

test("built packages and static exports exist and match library count", () => {
  const manifestPath = path.join(ROOT, "packages/static/manifest.json");
  assert.ok(fs.existsSync(manifestPath), "packages/static/manifest.json must exist");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  assert.equal(manifest.count, spots.length);
  assert.equal(manifest.variant, DEFAULT_VARIANT);
  assert.ok(fs.existsSync(path.join(ROOT, "packages/static/light/ai-thinking.svg")));
  assert.ok(fs.existsSync(path.join(ROOT, "packages/static/dark/ai-thinking.svg")));
  for (const v of EXPECTED_VARIANTS) {
    assert.ok(fs.existsSync(path.join(ROOT, "packages/static", v, "light/ai-thinking.svg")), `missing static ${v} light export`);
    assert.ok(fs.existsSync(path.join(ROOT, "packages/static", v, "dark/ai-thinking.svg")), `missing static ${v} dark export`);
  }
  assert.ok(fs.existsSync(path.join(ROOT, "docs/spots-bundle.js")));
});

test("v0.1.1 skill blind-pass spots are present and render cleanly", () => {
  const newIds = [
    "onboarding-welcome",
    "cookie-preferences",
    "ai-translation",
    "empty-trash",
    "referral-gift",
    "theme-switcher",
  ];
  for (const id of newIds) {
    const s = getSpot(id);
    assert.ok(s, `Missing new spot: ${id}`);
    const svg = renderSpotById(id, { theme: "auto", accent: "#2563EB", trigger: "hover" });
    assert.ok(svg.includes(`data-spot="${id}"`));
  }
});

test("all 6 SVG-native big-tech style variants render distinct valid SVGs across light and dark", () => {
  const outputs = new Set();
  for (const v of EXPECTED_VARIANTS) {
    const svgLight = renderSpotById("ai-thinking", { accent: "#2563EB", theme: "light", variant: v, trigger: "hover" });
    const svgDark = renderSpotById("ai-thinking", { accent: "#2563EB", theme: "dark", style: v, trigger: "hover" });
    assert.ok(svgLight.includes(`data-variant="${v}"`), `Missing data-variant for ${v}`);
    assert.ok(svgDark.includes(`data-variant="${v}"`), `Missing style alias support for ${v}`);
    assert.ok(svgLight.includes(`cs-style-${v}`));
    outputs.add(svgLight);
    outputs.add(svgDark);
  }
  assert.equal(outputs.size, 12, "Expected 12 distinct outputs across 6 variants x 2 themes");
  const linearLight = renderSpotById("ai-thinking", { accent: "#2563EB", theme: "light", variant: "linear-micro-ui", trigger: "none" });
  const linearDark = renderSpotById("ai-thinking", { accent: "#2563EB", theme: "dark", variant: "linear-micro-ui", trigger: "none" });
  assert.match(linearLight, /--cs-ink:#F4F7FC/);
  assert.match(linearDark, /--cs-ink:#F4F7FC/);
});

test("gallery snippets for every framework tab are copy-paste valid", () => {
  const tabs = ["react", "vue", "svelte", "wc", "svg", "prompt"];
  const sample = [getSpot("empty-inbox"), getSpot("error-404"), getSpot("ai-thinking")];
  for (const spot of sample) {
    for (const variant of EXPECTED_VARIANTS) {
      for (const tab of tabs) {
        const svg = tab === "svg" ? renderSpot(spot, { accent: "#2563EB", theme: "dark", variant, trigger: "hover" }) : "";
        const snippet = buildSnippet(spot, tab, {
          accent: "#2563EB",
          theme: "dark",
          variant,
          trigger: "hover",
          svg,
        });
        const check = assertSnippetValid(snippet, tab, spot.id);
        assert.equal(check.ok, true, `${spot.id} ${variant} ${tab}: ${check.issues.join("; ")}\n${snippet}`);
        if (tab !== "svg" && tab !== "prompt") {
          const copy = getEmptyCopy(spot);
          assert.match(snippet, new RegExp(copy.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
          assert.match(snippet, new RegExp(copy.cta.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
          if (tab === "react") {
            assert.match(snippet, /textAlign: "center"/);
            assert.match(snippet, /maxWidth: "320px"/);
            assert.match(snippet, /background: "#2563EB"/);
          } else {
            assert.match(snippet, /text-align: center/);
            assert.match(snippet, /max-width: 320px/);
            assert.match(snippet, /background: #2563EB/);
          }
        }
      }
    }
  }

  const zhSnippet = buildSnippet(getSpot("empty-inbox"), "react", { lang: "zh" });
  assert.match(zhSnippet, /还没有消息/);
  assert.match(zhSnippet, /写消息/);
  assert.match(zhSnippet, /textAlign: "center"/);
  assert.equal(assertSnippetValid(zhSnippet, "react", "empty-inbox").ok, true);

  const linearSnippet = buildSnippet(getSpot("empty-inbox"), "wc", {
    variant: "linear-micro-ui",
    theme: "auto",
    accent: "#F43F5E",
  });
  assert.match(linearSnippet, /background: #0A0B10/);
  assert.match(linearSnippet, /color: #f8fafc/);
  assert.match(linearSnippet, /background: #F43F5E/);
  assert.equal(assertSnippetValid(linearSnippet, "wc", "empty-inbox").ok, true);

  const broken = `export function EmptyState() {\n  return <EmptyInbox accent="#2563EB" variant="linear-micro-ui" theme="dark" trigger="hover"\n/>;`;
  const brokenCheck = assertSnippetValid(broken, "react", "empty-inbox");
  assert.equal(brokenCheck.ok, false, "clipped React snippet must fail validation");
});

test("public docs avoid internal review notes and stale library counts", () => {
  const files = ["README.md", "README.zh-CN.md", "SKILL.md", "PROMPT.md", "docs/index.html", "docs/playground.html", "docs/playground.js", "package.json"];
  const banned = [
    /Wei approved/i,
    /2026-12-25/,
    /4 switchable studio styles/i,
    /102 spots/i,
    /102 open-source/i,
    /确认保留的画风/,
  ];
  for (const rel of files) {
    const text = fs.readFileSync(path.join(ROOT, rel), "utf8");
    for (const pattern of banned) {
      assert.equal(pattern.test(text), false, `${rel} still contains ${pattern}`);
    }
  }
  const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
  assert.match(readme, /npx skills add averycraftlab\/craft-spots/);
  assert.ok(readme.indexOf("npx skills add averycraftlab/craft-spots") < readme.indexOf("## Use a spot in your app"));
  assert.match(readme, /download an animated GIF/);
  assert.match(readme, /composed empty state/);
  assert.match(readme, /108 illustrations/);
  assert.match(readme, /textAlign: "center"/);
  assert.match(readme, /Compose message/);
  const gallery = fs.readFileSync(path.join(ROOT, "docs/index.html"), "utf8");
  assert.match(gallery, /npx skills add averycraftlab\/craft-spots/);
  assert.match(gallery, /id="skillPromptBox">npx skills add averycraftlab\/craft-spots<\/pre>/);
  assert.match(gallery, /#skillPromptBox \{[^}]*white-space:\s*pre-wrap/);
  assert.match(gallery, /Copy Install Command/);
  assert.match(gallery, /复制安装命令/);
  assert.equal(/Copy Install Prompt/.test(gallery), false);
  assert.equal(/Paste this prompt into Claude Code/.test(gallery), false);
  assert.equal(/复制安装提示词/.test(gallery), false);
  assert.match(gallery, /Download this style/);
  assert.match(gallery, /pointer: coarse/);
  assert.match(gallery, /function previewTrigger\(motion, featured\)/);
  assert.match(gallery, /prefers-reduced-motion: reduce/);
  assert.match(gallery, /trigger: previewTrigger\(state\.motion\)/);
  assert.match(gallery, /trigger: previewTrigger\(state\.motion, true\)/);
  assert.match(gallery, /data-copy=/);
  assert.match(gallery, /assets\/style-showcase\.png/);
  assert.match(gallery, /Six SVG-native styles shown across the same spot illustrations/);
  assert.match(gallery, /id="skillStyleSamples"/);
  assert.match(gallery, /renderSkillStyleSamples/);
  assert.match(gallery, /#skillShowcaseImg \{ display: none; \}/);
  assert.doesNotMatch(gallery, /skill-blind\.png/);
  assert.doesNotMatch(gallery, /blind-test/i);
  assert.match(gallery, /class="gallery-panel"/);
  assert.match(gallery, /id="styleBar" title="Illustration Style" style="flex-wrap:wrap"/);
  assert.doesNotMatch(gallery, /#styleBar \{[^}]*flex-wrap:\s*nowrap/);
  assert.doesNotMatch(gallery, /#styleBar \{[^}]*overflow-x:\s*auto/);
  assert.ok(fs.existsSync(path.join(ROOT, "docs/assets/style-showcase.png")));
  assert.ok(fs.existsSync(path.join(ROOT, "docs/skill-blind.png")));
  assert.ok(fs.existsSync(path.join(ROOT, "assets/skill-blind.png")));
  assert.ok(fs.existsSync(path.join(ROOT, "docs/example.html")));
  const example = fs.readFileSync(path.join(ROOT, "docs/example.html"), "utf8");
  assert.match(example, /spots-bundle\.js/);
  assert.match(example, /empty-inbox/);
  assert.match(example, /Copy web component snippet/);
  assert.match(example, /Copy React snippet/);
  assert.match(example, /Copy empty state/);
  assert.match(example, /Download GIF/);
  assert.match(example, /gif-export\.js/);
  assert.match(example, /downloadEmptyStateGif/);
  assert.match(example, /data-gif/);
  assert.match(example, /data-copy-empty/);
  assert.match(example, /state\.selected/);
  assert.match(example, /buildSnippet\(CS\.getSpot\(id \|\| state\.selected\), "wc"/);
  assert.match(example, /buildSnippet\(CS\.getSpot\(id \|\| state\.selected\), "react"/);
  assert.match(example, /getEmptyCopy/);
  assert.match(example, /function previewTrigger\(\)/);
  assert.match(example, /prefers-reduced-motion: reduce/);
  assert.match(example, /hover: none/);
  assert.match(example, /pointer: coarse/);
  assert.match(example, /trigger: previewTrigger\(\)/);
  assert.match(example, /trigger: "hover"/);
  assert.match(example, /complete empty state/);
  assert.match(example, /#snippet \{[^}]*white-space:\s*pre-wrap/);
  assert.match(readme, /<craft-spot[\s\S]*name="empty-inbox"/);
  assert.match(readme, /No messages yet/);
  assert.match(readme, /You are live/);
  assert.match(readme, /No workflow yet/);
  assert.match(readme, /text-align: center/);
  assert.doesNotMatch(readme, /<craft-spot name="empty-inbox" variant="notion-ink"/);
  assert.doesNotMatch(readme, /<CraftSpot name="rocket-launch"/);
  assert.doesNotMatch(readme, /<CraftSpot name="agent-workflow"/);
  assert.ok(readme.includes(buildSnippet(getSpot("empty-inbox"), "wc", {
    variant: "notion-ink",
    accent: "#2563EB",
    theme: "auto",
    trigger: "hover",
  })));
  assert.ok(readme.includes(buildSnippet(getSpot("rocket-launch"), "vue", {
    variant: "linear-micro-ui",
    accent: "#6366F1",
    theme: "dark",
    trigger: "hover",
  })));
  assert.ok(readme.includes(buildSnippet(getSpot("agent-workflow"), "svelte", {
    variant: "anthropic-warm",
    accent: "#D97757",
    theme: "auto",
    trigger: "always",
  })));
  assert.match(readme, /craft-spots-saas-lofi-duotone\.zip/);
  assert.match(readme, /--accent "#22C55E"/);
  assert.match(readme, /spots\/empty-inbox\.html/);
  assert.match(gallery, /spots\/" \+ sharedSpot \+ "\.html"/);
  assert.match(gallery, /Open page/);
  assert.match(gallery, /playground\.html/);
  assert.match(readme, /playground\.html/);
  assert.match(readme, /docs\/og\.png/);
  assert.doesNotMatch(readme, /assets\/skill-blind\.png/);
  assert.match(readme, /assets\/hero-grid\.gif[\s\S]*docs\/assets\/style-showcase\.png/);
  assert.ok(fs.existsSync(path.join(ROOT, "assets/hero-grid.gif")));
  assert.ok(fs.statSync(path.join(ROOT, "assets/hero-grid.gif")).size < 2_000_000);
  assert.equal(readme.split("docs/assets/style-showcase.png").length - 1, 1);
  assert.match(readme, /## One illustration, 6 SVG-native styles/);
  const readmeZh = fs.readFileSync(path.join(ROOT, "README.zh-CN.md"), "utf8");
  assert.match(readmeZh, /assets\/hero-grid\.gif[\s\S]*docs\/assets\/style-showcase\.png/);
  assert.equal(readmeZh.split("docs/assets/style-showcase.png").length - 1, 1);
  assert.match(readmeZh, /## 同一张插画，6 套纯 SVG 画风/);
  assert.match(readmeZh, /docs\/og\.png/);
  assert.doesNotMatch(readmeZh, /skill-blind\.png/);
  assert.ok(readmeZh.indexOf("npx skills add averycraftlab/craft-spots") < readmeZh.indexOf("## 在应用里使用"));
  assert.match(readmeZh, /动态 GIF/);
  assert.match(readmeZh, /完整空状态/);
  assert.match(readmeZh, /还没有消息/);
  assert.match(readmeZh, /同事发来的内容会出现在这里。/);
  assert.match(readmeZh, /写消息/);
  assert.match(readmeZh, /text-align: center/);
  assert.doesNotMatch(readmeZh, /<craft-spot name="empty-inbox" variant="notion-ink"/);
  assert.ok(readmeZh.includes(buildSnippet(getSpot("empty-inbox"), "wc", {
    variant: "notion-ink",
    accent: "#2563EB",
    theme: "auto",
    trigger: "hover",
    lang: "zh",
  })));
  const skill = fs.readFileSync(path.join(ROOT, "SKILL.md"), "utf8");
  assert.match(skill, /assets\/skill-blind\.png/);
  for (const v of EXPECTED_VARIANTS) {
    const zipPath = path.join(ROOT, "docs/downloads", `craft-spots-${v}.zip`);
    assert.ok(fs.existsSync(zipPath), `missing style pack ${v}`);
    assert.ok(fs.statSync(zipPath).size > 10000, `style pack ${v} is too small`);
  }
});

test("each spot has a shareable page with copy-paste metadata", () => {
  const sitemap = fs.readFileSync(path.join(ROOT, "docs/sitemap.xml"), "utf8");
  assert.ok(fs.existsSync(path.join(ROOT, "docs/spots/index.html")));
  const pageJs = fs.readFileSync(path.join(ROOT, "docs/spot-page.js"), "utf8");
  assert.match(pageJs, /descriptionZh/);
  assert.match(pageJs, /lang: state\.lang/);
  assert.match(pageJs, /button\[data-motion\]/);
  assert.match(pageJs, /theme: themeFor\(state\.variant, state\.theme\)/);
  assert.match(pageJs, /stageEmptyTitle/);
  assert.match(pageJs, /stageEmptyCta/);
  const gallery = fs.readFileSync(path.join(ROOT, "docs/index.html"), "utf8");
  assert.match(gallery, /white-space: nowrap/);
  assert.match(gallery, /\.categories \{[^}]*flex-wrap:\s*wrap/);
  assert.doesNotMatch(gallery, /\.categories \{[^}]*overflow-x:\s*auto/);
  assert.doesNotMatch(gallery, /\.categories \{[^}]*scrollbar-width:\s*none/);
  assert.match(gallery, /id="categorySelect"/);
  assert.match(gallery, /id="gridEmpty"/);
  assert.match(gallery, /CS\.getSpot\("no-results"\)/);
  assert.match(gallery, /id="clearSearchBtn"/);
  assert.match(gallery, /state\.query = ""/);
  assert.match(gallery, /state\.category = "all"/);
  assert.match(gallery, /grid-empty\.is-dark/);
  assert.match(gallery, /surface === "dark"/);
  assert.match(gallery, /darkNative \? stageBg : CS\.getStyleMeta\(state\.variant\)\.bgLight/);
  assert.match(gallery, /@media \(max-width: 389px\)/);
  assert.match(gallery, /max-height: 820px/);
  assert.match(gallery, /id="installCmd">npm install github:averycraftlab\/craft-spots/);
  assert.match(gallery, /#heroInstallSnippet,\s*#modalCode \{[^}]*white-space:\s*pre-wrap/);
  assert.match(gallery, /id="copyHeroSnippetBtn"/);
  assert.match(gallery, /copyUseSnippet: "Copy snippet"/);
  assert.match(gallery, /copyUseSnippet: "复制代码"/);
  assert.match(gallery, /\$\("copyHeroSnippetBtn"\)\.textContent = t\.copyUseSnippet/);
  assert.match(gallery, /navigator\.clipboard\.writeText\(\$\("heroInstallSnippet"\)\.textContent\)/);
  assert.match(gallery, /\$\("copyHeroSnippetBtn"\)\.textContent = i18n\[state\.lang\]\.copyUseSnippet/);
  assert.match(gallery, /\$\("copyCodeBtn"\)\.textContent = i18n\[state\.lang\]\.copySnippet/);
  assert.match(gallery, /\$\("copySkillBtn"\)\.textContent = i18n\[state\.lang\]\.copySkill/);
  assert.match(gallery, /\$\("copyInstallBtn"\)\.textContent = i18n\[state\.lang\]\.copyInstall/);
  assert.match(gallery, /\$\("copyLinkBtn"\)\.textContent = i18n\[state\.lang\]\.copyLink/);
  assert.match(gallery, /btn\.textContent = i18n\[state\.lang\]\.copySvg/);
  assert.doesNotMatch(gallery, /copyHeroSnippetBtn"\)\.textContent = orig/);
  assert.match(gallery, /id="skillNavBtn"/);
  assert.doesNotMatch(gallery, /#skillNavBtn \{ display: none; \}/);
  assert.doesNotMatch(gallery, /\.install-bar \{ display: none; \}/);
  assert.match(gallery, /\.hero-cta \{ display: none; \}/);
  assert.match(gallery, /categoryLabel: "分类"/);
  const spotCss = fs.readFileSync(path.join(ROOT, "docs/spot-page.css"), "utf8");
  assert.match(spotCss, /\.brand \{[^}]*white-space: nowrap/);
  assert.match(spotCss, /#snippet \{[^}]*white-space:\s*pre-wrap/);
  assert.match(spotCss, /\.stage-empty/);
  const pagesScript = fs.readFileSync(path.join(ROOT, "scripts/build-spot-pages.mjs"), "utf8");
  const ogWriter = pagesScript.slice(pagesScript.indexOf("async function writeOgImages"));
  assert.match(ogWriter, /getEmptyCopy\(spot\)/);
  assert.match(ogWriter, /escapeHtml\(copy\.title\)/);
  assert.match(ogWriter, /escapeHtml\(copy\.body\)/);
  assert.match(ogWriter, /escapeHtml\(copy\.cta\)/);
  assert.doesNotMatch(ogWriter, /spot\.description/);
  assert.match(pageJs, /downloadPngBtn/);
  assert.match(pageJs, /downloadGifBtn/);
  assert.match(pageJs, /spot\.id \+ "-" \+ state\.variant \+ "@2x\.png"/);
  assert.match(pageJs, /currentSvg\(480, 360, "always"\)/);
  assert.match(pageJs, /downloadGif: "下载 GIF"/);
  assert.match(pageJs, /allSpots: "全部 108 张插画"/);
  assert.match(pageJs, /example: "打开空状态示例"/);
  assert.match(pageJs, /tryPlayground: "放进空状态里试试"/);
  assert.match(pageJs, /function previewTrigger\(motion, featured\)/);
  assert.match(pageJs, /previewTrigger\(state\.motion, true\)/);
  assert.match(pageJs, /previewTrigger\(state\.motion\)/);
  assert.match(pageJs, /hover: "悬停"/);
  assert.match(pageJs, /always: "始终开启"/);
  assert.match(pageJs, /none: "静止"/);
  assert.match(pageJs, /copySvg: "复制 SVG"/);
  assert.match(pageJs, /downloadSvg: "下载 SVG"/);
  assert.match(pageJs, /copySnippet: "复制代码"/);
  assert.match(pageJs, /related: "同类更多"/);
  assert.match(pageJs, /cat\.nameZh/);
  assert.doesNotMatch(pageJs, /descriptionZh\s*=/);
  assert.match(pageJs, /spot\.motionSummary/);
  for (const spot of spots) {
    const pagePath = path.join(ROOT, "docs/spots", `${spot.id}.html`);
    assert.ok(fs.existsSync(pagePath), `missing spot page ${spot.id}`);
    const html = fs.readFileSync(pagePath, "utf8");
    assert.match(html, new RegExp(`data-spot="${spot.id}"`));
    assert.match(html, /og:image/);
    assert.match(html, /id="downloadGifBtn"/);
    assert.match(html, /gif-export\.js/);
    const shareTitle = `${spot.emptyCopy.title} — craft-spots`.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const shareBody = spot.emptyCopy.body.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const drawing = spot.description.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    assert.match(html, new RegExp(`<title>${shareTitle}</title>`));
    assert.match(html, new RegExp(`name="description" content="${shareBody}"`));
    assert.match(html, new RegExp(`property="og:title" content="${shareTitle}"`));
    assert.match(html, new RegExp(`property="og:description" content="${shareBody}"`));
    assert.match(html, new RegExp(`name="twitter:title" content="${shareTitle}"`));
    assert.match(html, new RegExp(`name="twitter:description" content="${shareBody}"`));
    assert.match(html, new RegExp(`name="twitter:image" content="https://averycraftlab\\.github\\.io/craft-spots/spots/og/${spot.id}\\.png"`));
    assert.doesNotMatch(html, new RegExp(`name="description" content="${drawing}`));
    assert.doesNotMatch(html, new RegExp(`property="og:description" content="${drawing}`));
    const catalogName = spot.name.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    assert.match(html, new RegExp(`id="spotTitle">${catalogName}</h1>`));
    assert.match(html, /Copy SVG/);
    assert.match(html, /Copy snippet/);
    assert.match(html, /spot-page\.js/);
    assert.match(html, /data-motion="hover"/);
    assert.match(html, /id="spotEmptyTitle"/);
    assert.match(html, /id="spotEmptyBody"/);
    assert.match(html, /id="stageEmptyTitle"/);
    assert.match(html, /id="stageEmptyBody"/);
    assert.match(html, /id="stageEmptyCta"/);
    assert.match(html, new RegExp(spot.emptyCopy.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.match(html, /id="spotLead"/);
    assert.ok(sitemap.includes(`/spots/${spot.id}.html`), `sitemap missing ${spot.id}`);
    const og = path.join(ROOT, "docs/spots/og", `${spot.id}.png`);
    assert.ok(fs.existsSync(og), `missing OG image ${spot.id}`);
    const ogBuf = fs.readFileSync(og);
    assert.ok(ogBuf.length > 5000, `OG image ${spot.id} is too small`);
    assert.equal(ogBuf.readUInt32BE(16), 1200, `OG image ${spot.id} width`);
    assert.equal(ogBuf.readUInt32BE(20), 630, `OG image ${spot.id} height`);
  }
});

test("empty-state playground can place any spot and copy a runnable HTML page", () => {
  const html = fs.readFileSync(path.join(ROOT, "docs/playground.html"), "utf8");
  const js = fs.readFileSync(path.join(ROOT, "docs/playground.js"), "utf8");
  assert.match(html, /playground\.js/);
  assert.match(html, /Copy HTML page/);
  assert.match(html, /Download GIF/);
  assert.match(html, /gif-export\.js/);
  assert.match(html, /Search 108 spots/);
  assert.match(html, /No messages yet/);
  assert.match(js, /cdn\.jsdelivr\.net\/gh\/averycraftlab\/craft-spots@main\/packages\/core\/web-component\.js/);
  assert.match(js, /craft-spot/);
  assert.match(js, /searchSpots/);
  assert.doesNotMatch(js, /searchSpots\(state\.query\)\.slice\(0,\s*8\)/);
  assert.match(js, /CS\.CATEGORIES/);
  assert.match(js, /picker-group-label/);
  assert.match(js, /revealSelectedInPicker/);
  assert.match(js, /list\.scrollTop \+=/);
  assert.match(js, /preserveScroll/);
  assert.match(js, /results\.scrollTop = previousScroll/);
  assert.match(js, /getEmptyCopy/);
  assert.match(js, /spot-thumb/);
  assert.match(js, /id="pickerEmpty"/);
  assert.match(js, /CS\.getSpot\("no-results"\)/);
  assert.match(js, /id="clearPickerBtn"/);
  assert.match(js, /No results/);
  assert.match(js, /Clear filters/);
  assert.doesNotMatch(js, /No matching spots/);
  assert.match(js, /buildSnippet/);
  assert.match(js, /button\[data-motion\]/);
  assert.match(js, /function previewTrigger\(motion\)/);
  assert.match(js, /previewTrigger\(state\.motion\)/);
  assert.match(js, /return "always"/);
  assert.match(js, /trigger: state\.motion/);
  assert.match(js, /downloadGifBtn/);
  assert.match(js, /downloadEmptyStateGif/);
  assert.match(js, /trigger: "always"/);
  assert.match(js, /heading: state\.heading/);
  assert.match(js, /body: state\.body/);
  assert.match(js, /cta: state\.cta/);
  const gifExport = fs.readFileSync(path.join(ROOT, "docs/gif-export.js"), "utf8");
  assert.match(gifExport, /function wrapText/);
  assert.match(gifExport, /isBreakableChar/);
  assert.match(gifExport, /breakOverflowToken/);
  assert.match(gifExport, /pendingSpace/);
  assert.doesNotMatch(gifExport, /split\(\/\\s\+\/\)/);
  assert.match(js, /linear-micro-ui/);
  assert.match(js, /monochrome-glass/);
  assert.match(js, /bgDark/);
  assert.match(js, /ArrowDown/);
  assert.doesNotMatch(js, /body: spot\.description/);
  assert.ok(fs.existsSync(path.join(ROOT, "docs/playground.css")));
  const playgroundCss = fs.readFileSync(path.join(ROOT, "docs/playground.css"), "utf8");
  assert.match(playgroundCss, /#htmlSnippet \{[^}]*white-space:\s*pre-wrap/);
  const sitemap = fs.readFileSync(path.join(ROOT, "docs/sitemap.xml"), "utf8");
  assert.match(sitemap, /playground\.html/);
});

test("repository social preview candidate is a 1280x640 PNG under 1 MB", () => {
  const preview = path.join(ROOT, "assets/social-preview.png");
  assert.ok(fs.existsSync(preview), "missing assets/social-preview.png");
  const buf = fs.readFileSync(preview);
  assert.ok(buf.length < 1024 * 1024, "social preview must stay under 1 MB");
  assert.equal(buf[0], 0x89);
  assert.equal(buf.toString("ascii", 1, 4), "PNG");
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  assert.equal(width, 1280);
  assert.equal(height, 640);
});

test("gallery, playground, and example pages expose a shareable Open Graph preview", () => {
  const ogPath = path.join(ROOT, "docs/og.png");
  assert.ok(fs.existsSync(ogPath), "missing docs/og.png");
  assert.ok(fs.statSync(ogPath).size > 20000, "docs/og.png is too small");
  const pages = [
    ["docs/index.html", "https://averycraftlab.github.io/craft-spots/"],
    ["docs/playground.html", "https://averycraftlab.github.io/craft-spots/playground.html"],
    ["docs/example.html", "https://averycraftlab.github.io/craft-spots/example.html"],
    ["docs/spots/index.html", "https://averycraftlab.github.io/craft-spots/spots/"],
  ];
  for (const [rel, url] of pages) {
    const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
    assert.match(html, /property="og:image" content="https:\/\/averycraftlab\.github\.io\/craft-spots\/og\.png"/);
    assert.match(html, /twitter:card" content="summary_large_image"/);
    assert.match(html, new RegExp(`og:url" content="${url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
    assert.doesNotMatch(html, /og:image" content="[^"]*skill-blind\.png"/);
  }
});

test("every spot ships product empty-state copy distinct from the drawing description", () => {
  assert.equal(spots.length, 108);
  for (const spot of spots) {
    const copy = getEmptyCopy(spot);
    const copyZh = getEmptyCopy(spot, "zh");
    assert.ok(copy, `${spot.id} is missing empty-state copy`);
    assert.ok(copy.title && copy.body && copy.cta, `${spot.id} empty-state copy is incomplete`);
    assert.ok(copyZh.title && copyZh.body && copyZh.cta, `${spot.id} Chinese empty-state copy is incomplete`);
    assert.notEqual(copy.body, spot.description, `${spot.id} empty-state body still describes the drawing`);
    assert.notEqual(copy.title, spot.description, `${spot.id} empty-state title still describes the drawing`);
  }
  const rateLimited = getEmptyCopy("rate-limited");
  assert.equal(rateLimited.title, "Too many requests");
  assert.match(rateLimited.body, /rate limit/i);
  assert.equal(rateLimited.cta, "Try again");
  const gallery = fs.readFileSync(path.join(ROOT, "docs/index.html"), "utf8");
  assert.match(gallery, /getEmptyCopy/);
  assert.match(gallery, /id="modalContextCta"/);
  assert.match(gallery, /class="modal-body"/);
  assert.match(gallery, /\.modal \{[^}]*overflow:\s*hidden/);
  assert.match(gallery, /\.modal-body \{[^}]*overflow-y:\s*auto/);
  assert.match(gallery, /\.modal-actions \{[^}]*flex-shrink:\s*0/);
  assert.match(gallery, /#modalSvgHost svg \{[^}]*width:\s*220px/);
  assert.match(gallery, /\$\("modalDesc"\)\.textContent = modalCopy\.body/);
  assert.doesNotMatch(gallery, /\$\("modalDesc"\)\.textContent = spot\.description/);
  assert.match(gallery, /modalContextCta"\)\.textContent = modalCopy\.cta/);
  assert.match(gallery, /themeDark: "深色"/);
  assert.match(gallery, /skillNav: "安装 Agent Skill"/);
  assert.match(gallery, /motionHover: "悬停"/);
  assert.match(gallery, /motionAlways: "始终开启"/);
  assert.match(gallery, /motionStatic: "静止"/);
  assert.match(gallery, /switchDark: "切换深色"/);
  assert.match(gallery, /copySnippet: "复制代码"/);
  assert.match(gallery, /downloadSvgBtn: "下载 SVG"/);
  assert.match(gallery, /downloadPng: "下载 2× PNG"/);
  assert.match(gallery, /downloadGif: "下载 GIF"/);
  assert.match(gallery, /id="downloadGifBtn"/);
  assert.match(gallery, /gif-export\.js/);
  assert.match(gallery, /trigger: "always"/);
  const gifExport = fs.readFileSync(path.join(ROOT, "docs/gif-export.js"), "utf8");
  assert.match(gifExport, /GIF89a/);
  assert.match(gifExport, /NETSCAPE2.0/);
  assert.match(gifExport, /trigger: "always"|getAnimations/);
  assert.match(gallery, /motionLabel: "动效"/);
  assert.match(gallery, /#openPageBtn \{ white-space: nowrap/);
  assert.doesNotMatch(gallery, /\$\("modalMotionText"\)\.textContent = "Motion: " \+ spot\.motionSummary/);
  const bundle = fs.readFileSync(path.join(ROOT, "docs/spots-bundle.js"), "utf8");
  assert.match(bundle, /"emptyCopy":/);
  assert.match(bundle, /Too many requests/);
});

test("package exports and CLI can render a spot from GitHub-install paths", async () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  assert.equal(pkg.bin["craft-spots"], "./bin/craft-spots.mjs");
  assert.equal(pkg.exports["./react"], "./packages/react/index.js");
  assert.ok(fs.existsSync(path.join(ROOT, "packages/react/index.js")));
  const { EmptyInbox } = await import("../packages/react/index.js").catch(() => ({ EmptyInbox: null }));
  // React is an optional peer; the module may fail to load without react installed.
  if (EmptyInbox) assert.equal(typeof EmptyInbox, "function");

  const { spawnSync } = await import("node:child_process");
  const listed = spawnSync(process.execPath, [path.join(ROOT, "bin/craft-spots.mjs"), "search", "inbox"], { encoding: "utf8" });
  assert.equal(listed.status, 0, listed.stderr);
  assert.match(listed.stdout, /empty-inbox/);
  const rateListed = spawnSync(process.execPath, [path.join(ROOT, "bin/craft-spots.mjs"), "search", "rate"], { encoding: "utf8" });
  assert.equal(rateListed.status, 0, rateListed.stderr);
  assert.match(rateListed.stdout, /rate-limited/);
  assert.doesNotMatch(rateListed.stdout, /prompt-composer|code-generation|celebration-burst|broken-link/);
  assert.match(rateListed.stdout, /1 match/);
  const mailListed = spawnSync(process.execPath, [path.join(ROOT, "bin/craft-spots.mjs"), "search", "mail"], { encoding: "utf8" });
  assert.equal(mailListed.status, 0, mailListed.stderr);
  assert.match(mailListed.stdout, /empty-inbox/);
  assert.match(mailListed.stdout, /payment-success/);
  assert.match(mailListed.stdout, /login-key/);
  const boxListed = spawnSync(process.execPath, [path.join(ROOT, "bin/craft-spots.mjs"), "search", "box"], { encoding: "utf8" });
  assert.equal(boxListed.status, 0, boxListed.stderr);
  assert.match(boxListed.stdout, /empty-inbox/);
  assert.match(boxListed.stdout, /inbox-zero/);
  const svg = spawnSync(process.execPath, [path.join(ROOT, "bin/craft-spots.mjs"), "svg", "empty-inbox", "--variant", "notion-ink", "--theme", "light"], { encoding: "utf8" });
  assert.equal(svg.status, 0, svg.stderr);
  assert.match(svg.stdout, /data-variant="notion-ink"/);
  assert.match(svg.stdout, /<svg /);
  const help = spawnSync(process.execPath, [path.join(ROOT, "bin/craft-spots.mjs"), "--help"], { encoding: "utf8" });
  assert.equal(help.status, 0, help.stderr);
  assert.match(help.stdout, /craft-spots gif <id>/);
  assert.match(help.stdout, /--empty-state/);
  const readmeCli = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
  const readmeZhCli = fs.readFileSync(path.join(ROOT, "README.zh-CN.md"), "utf8");
  assert.match(readmeCli, /craft-spots gif empty-inbox --variant linear-micro-ui --out empty-inbox\.gif/);
  assert.match(readmeZhCli, /craft-spots gif empty-inbox --variant linear-micro-ui --out empty-inbox\.gif/);
});

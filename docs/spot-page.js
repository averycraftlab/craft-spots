(function () {
  const CS = window.CraftSpots;
  const spotId = document.body.dataset.spot;
  const spot = CS.getSpot(spotId);
  if (!spot) {
    document.body.innerHTML = "<main class='wrap'><p>Unknown illustration.</p><p><a href='../index.html'>Back to gallery</a></p></main>";
    return;
  }

  const state = {
    variant: CS.DEFAULT_VARIANT,
    accent: "#2563EB",
    theme: "light",
    motion: "hover",
    tab: "react",
    lang: "en",
  };

  const i18n = {
    en: {
      allSpots: "All 108 spots",
      example: "Empty-state example",
      tryPlayground: "Try in empty state",
      hover: "Hover",
      always: "Always on",
      none: "Static",
      darkSurface: "Dark surface",
      lightSurface: "Light surface",
      copySvg: "Copy SVG",
      downloadSvg: "Download SVG",
      downloadPng: "Download PNG",
      downloadGif: "Download GIF",
      encodingGif: "Encoding GIF…",
      copyLink: "Copy page link",
      copySnippet: "Copy snippet",
      related: "More in this category",
      copied: "Copied",
      accent: "Accent",
      installNote: 'Packages are not on npm yet. Install with <code>npm install github:averycraftlab/craft-spots</code>, or paste the web component snippet.',
    },
    zh: {
      allSpots: "全部 108 张插画",
      example: "打开空状态示例",
      tryPlayground: "放进空状态里试试",
      hover: "悬停",
      always: "始终开启",
      none: "静止",
      darkSurface: "深色背景",
      lightSurface: "浅色背景",
      copySvg: "复制 SVG",
      downloadSvg: "下载 SVG",
      downloadPng: "下载 PNG",
      downloadGif: "下载 GIF",
      encodingGif: "正在生成 GIF…",
      copyLink: "复制页面链接",
      copySnippet: "复制代码",
      related: "同类更多",
      copied: "已复制",
      accent: "主色",
      installNote: '目前尚未发布到 npm。可用 <code>npm install github:averycraftlab/craft-spots</code> 安装，或粘贴网页组件代码。',
    },
  };

  const $ = (id) => document.getElementById(id);

  function t() {
    return i18n[state.lang] || i18n.en;
  }

  function categoryLabel() {
    const cat = (CS.CATEGORIES || []).find((c) => c.id === spot.category);
    if (!cat) return "";
    return state.lang === "zh" ? (cat.nameZh || cat.name) : cat.name;
  }

  function applyChrome() {
    const copy = t();
    const allSpots = document.querySelector('.nav a[href="../index.html"]');
    const example = document.querySelector('.nav a[href="../example.html"]');
    if (allSpots) allSpots.textContent = copy.allSpots;
    if (example) example.textContent = copy.example;
    if ($("tryPlaygroundBtn")) $("tryPlaygroundBtn").textContent = copy.tryPlayground;
    const hoverBtn = document.querySelector('#motionBar [data-motion="hover"]');
    const alwaysBtn = document.querySelector('#motionBar [data-motion="always"]');
    const noneBtn = document.querySelector('#motionBar [data-motion="none"]');
    if (hoverBtn) hoverBtn.textContent = copy.hover;
    if (alwaysBtn) alwaysBtn.textContent = copy.always;
    if (noneBtn) noneBtn.textContent = copy.none;
    if ($("themeBtn")) $("themeBtn").textContent = state.theme === "dark" ? copy.lightSurface : copy.darkSurface;
    if ($("copySvgBtn")) $("copySvgBtn").textContent = copy.copySvg;
    if ($("downloadSvgBtn")) $("downloadSvgBtn").textContent = copy.downloadSvg;
    if ($("downloadPngBtn")) $("downloadPngBtn").textContent = copy.downloadPng;
    if ($("downloadGifBtn")) $("downloadGifBtn").textContent = copy.downloadGif;
    if ($("copyLinkBtn")) $("copyLinkBtn").textContent = copy.copyLink;
    if ($("copySnippetBtn")) $("copySnippetBtn").textContent = copy.copySnippet;
    const relatedHeading = document.querySelector(".related h2");
    if (relatedHeading) relatedHeading.textContent = copy.related;
    const categoryNote = $("spotMotion") && $("spotMotion").nextElementSibling;
    if (categoryNote && categoryNote.classList.contains("note")) categoryNote.textContent = categoryLabel();
    const installNote = [...document.querySelectorAll(".hero p.note")].find((note) => note.id !== "spotMotion" && note !== categoryNote);
    if (installNote) installNote.innerHTML = copy.installNote;
  }

  function themeFor(variant, theme) {
    return CS.getStyleMeta(variant).surface === "dark" ? "dark" : theme;
  }

  function previewTrigger(motion, featured) {
    if (motion === "none" || motion === "always") return motion;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "none";
    if (featured) return "always";
    if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return "always";
    return "hover";
  }

  function currentSvg(width, height, trigger) {
    return CS.renderSpot(spot, {
      accent: state.accent,
      theme: themeFor(state.variant, state.theme),
      variant: state.variant,
      trigger: trigger || state.motion,
      width: width || 320,
      height: height || 240,
      scopeId: "page-" + spot.id + "-" + state.variant,
    });
  }

  function pageUrl() {
    const params = new URLSearchParams();
    if (state.variant !== CS.DEFAULT_VARIANT) params.set("variant", state.variant);
    if (state.accent.toLowerCase() !== "#2563eb") params.set("accent", state.accent);
    if (state.theme === "dark") params.set("theme", "dark");
    if (state.lang === "zh") params.set("lang", "zh");
    const q = params.toString();
    return location.origin + location.pathname + (q ? "?" + q : "");
  }

  function writeUrl() {
    const next = pageUrl().replace(location.origin, "");
    history.replaceState(null, "", next);
  }

  function readUrl() {
    const params = new URLSearchParams(location.search);
    if (params.get("variant")) state.variant = CS.normalizeVariant(params.get("variant"));
    const accent = params.get("accent");
    if (accent) state.accent = accent.startsWith("#") ? accent : "#" + accent;
    if (params.get("theme") === "dark") state.theme = "dark";
    if (params.get("lang") === "zh") state.lang = "zh";
  }

  async function copyText(btn, text) {
    await navigator.clipboard.writeText(text);
    const orig = btn.textContent;
    btn.textContent = t().copied;
    setTimeout(() => { btn.textContent = orig; }, 1200);
  }

  function downloadBlob(name, blob) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
  }

  function render() {
    const meta = CS.getStyleMeta(state.variant);
    const effTheme = themeFor(state.variant, state.theme);
    document.documentElement.style.setProperty("--accent", state.accent);
    $("stage").style.background = effTheme === "dark" ? meta.bgDark : meta.bgLight;
    $("stage").classList.toggle("dark", effTheme === "dark");
    const copy = CS.getEmptyCopy(spot, state.lang) || {};
    if ($("stageSpot")) $("stageSpot").innerHTML = currentSvg(320, 240, previewTrigger(state.motion, true));
    else $("stage").innerHTML = currentSvg(360, 270, previewTrigger(state.motion, true));
    if ($("stageEmptyTitle")) $("stageEmptyTitle").textContent = copy.title || spot.name;
    if ($("stageEmptyBody")) $("stageEmptyBody").textContent = copy.body || "";
    if ($("stageEmptyCta")) {
      $("stageEmptyCta").textContent = copy.cta || "Continue";
      $("stageEmptyCta").style.background = state.accent;
      $("stageEmptyCta").style.borderColor = state.accent;
    }
    $("spotTitle").textContent = state.lang === "zh" ? (spot.nameZh || spot.name) : spot.name;
    if ($("spotEmptyTitle")) $("spotEmptyTitle").textContent = copy.title || spot.name;
    if ($("spotEmptyBody")) $("spotEmptyBody").textContent = copy.body || "";
    $("spotLead").textContent = state.lang === "zh" && spot.descriptionZh ? spot.descriptionZh : spot.description;
    $("spotMotion").textContent = spot.motionSummary || "";
    if ($("langBtn")) $("langBtn").textContent = state.lang === "zh" ? "EN" : "中文";
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    applyChrome();
    $("spotId").textContent = spot.id + " · " + state.variant;
    if ($("tryPlaygroundBtn")) {
      const params = new URLSearchParams();
      params.set("spot", spot.id);
      if (state.variant !== CS.DEFAULT_VARIANT) params.set("variant", state.variant);
      if (state.accent.toLowerCase() !== "#2563eb") params.set("accent", state.accent);
      if (state.theme === "dark") params.set("theme", "dark");
      $("tryPlaygroundBtn").href = "../playground.html?" + params.toString();
    }
    $("styles").innerHTML = CS.STYLES.map((s) =>
      '<button type="button" class="style-btn' + (s.id === state.variant ? " active" : "") + '" data-v="' + s.id + '">' + s.name + "</button>"
    ).join("");
    $("styles").querySelectorAll("button").forEach((btn) => {
      btn.onclick = () => { state.variant = btn.dataset.v; writeUrl(); render(); };
    });
    $("swatches").innerHTML = Object.values(CS.PALETTES).map((p) =>
      '<button type="button" class="swatch' + (p.hex.toLowerCase() === state.accent.toLowerCase() ? " active" : "") + '" data-hex="' + p.hex + '" style="background:' + p.hex + '" title="' + p.name + '"></button>'
    ).join("") + '<input id="accentPicker" type="color" value="' + state.accent + '" title="' + t().accent + '" />';
    $("swatches").querySelectorAll("[data-hex]").forEach((btn) => {
      btn.onclick = () => { state.accent = btn.dataset.hex; writeUrl(); render(); };
    });
    $("accentPicker").oninput = (e) => { state.accent = e.target.value; writeUrl(); render(); };
    $("motionBar").querySelectorAll("button[data-motion]").forEach((btn) => btn.classList.toggle("active", btn.dataset.motion === state.motion));
    const svg = currentSvg(240, 180, state.motion);
    $("snippet").textContent = state.tab === "svg" ? svg : CS.buildSnippet(spot, state.tab, {
      accent: state.accent,
      theme: themeFor(state.variant, state.theme),
      variant: state.variant,
      trigger: state.motion,
      lang: state.lang,
      svg,
    });
    document.querySelectorAll(".tab").forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === state.tab));

    const related = CS.spots.filter((s) => s.category === spot.category && s.id !== spot.id).slice(0, 6);
    const relatedQuery = location.search || "";
    const relatedBg = themeFor(state.variant, state.theme) === "dark" ? meta.bgDark : meta.bgLight;
    const relatedFg = themeFor(state.variant, state.theme) === "dark" ? "#F8FAFC" : "#18181B";
    $("related").innerHTML = related.map((s) => {
      const svgRel = CS.renderSpot(s, {
        accent: state.accent,
        theme: themeFor(state.variant, state.theme),
        variant: state.variant,
        trigger: previewTrigger(state.motion),
        width: 240,
        height: 180,
        scopeId: "rel-" + s.id,
      });
      const relatedName = state.lang === "zh" ? (s.nameZh || s.name) : s.name;
      return '<a href="./' + s.id + ".html" + relatedQuery + '" style="background:' + relatedBg + ";color:" + relatedFg + '"><div>' + svgRel + "</div><span>" + relatedName + "</span></a>";
    }).join("");
  }

  const nav = document.querySelector(".nav");
  if (nav && !$("tryPlaygroundBtn")) {
    const tryLink = document.createElement("a");
    tryLink.className = "btn";
    tryLink.id = "tryPlaygroundBtn";
    tryLink.textContent = t().tryPlayground;
    nav.insertBefore(tryLink, nav.lastElementChild);
  }

  readUrl();
  $("themeBtn").onclick = () => { state.theme = state.theme === "dark" ? "light" : "dark"; writeUrl(); render(); };
  if ($("langBtn")) {
    $("langBtn").onclick = () => {
      state.lang = state.lang === "zh" ? "en" : "zh";
      writeUrl();
      render();
    };
  }
  $("motionBar").querySelectorAll("button[data-motion]").forEach((btn) => {
    btn.onclick = () => { state.motion = btn.dataset.motion; render(); };
  });
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.onclick = () => { state.tab = btn.dataset.tab; render(); };
  });
  $("copySvgBtn").onclick = (e) => copyText(e.currentTarget, currentSvg(240, 180, state.motion));
  $("copySnippetBtn").onclick = (e) => copyText(e.currentTarget, $("snippet").textContent);
  $("copyLinkBtn").onclick = (e) => copyText(e.currentTarget, pageUrl());
  $("downloadSvgBtn").onclick = () => {
    downloadBlob(spot.id + "-" + state.variant + ".svg", new Blob([currentSvg(240, 180, state.motion)], { type: "image/svg+xml;charset=utf-8" }));
  };
  $("downloadPngBtn").onclick = () => {
    const svg = currentSvg(480, 360, "none");
    const img = new Image();
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext("2d");
      const meta = CS.getStyleMeta(state.variant);
      ctx.fillStyle = themeFor(state.variant, state.theme) === "dark" ? meta.bgDark : meta.bgLight;
      ctx.fillRect(0, 0, 480, 360);
      ctx.drawImage(img, 0, 0, 480, 360);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => downloadBlob(spot.id + "-" + state.variant + "@2x.png", blob));
    };
    img.src = url;
  };
  if ($("downloadGifBtn")) {
    $("downloadGifBtn").onclick = async () => {
      if (!window.CraftSpotsGif) return;
      const btn = $("downloadGifBtn");
      const copy = t();
      const meta = CS.getStyleMeta(state.variant);
      const effTheme = themeFor(state.variant, state.theme);
      btn.disabled = true;
      btn.textContent = copy.encodingGif;
      try {
        await window.CraftSpotsGif.downloadSpotGif({
          svgMarkup: currentSvg(480, 360, "always"),
          background: effTheme === "dark" ? meta.bgDark : meta.bgLight,
          filename: spot.id + "-" + state.variant + "-" + effTheme + ".gif",
        });
      } finally {
        btn.disabled = false;
        btn.textContent = t().downloadGif;
      }
    };
  }
  render();
})();

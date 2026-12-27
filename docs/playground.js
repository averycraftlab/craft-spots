(function () {
  const CS = window.CraftSpots;
  const CDN = "https://cdn.jsdelivr.net/gh/averycraftlab/craft-spots@main/packages/core/web-component.js";
  const $ = (id) => document.getElementById(id);

  const state = {
    spotId: "empty-inbox",
    variant: CS.DEFAULT_VARIANT,
    accent: "#2563EB",
    theme: "light",
    motion: "hover",
    heading: "",
    body: "",
    cta: "",
    query: "",
    customCopy: false,
  };

  function currentSpot() {
    return CS.getSpot(state.spotId) || CS.getSpot("empty-inbox");
  }

  function themeFor(variant, theme) {
    return CS.getStyleMeta(variant).surface === "dark" ? "dark" : theme;
  }

  function defaultsFor(spot) {
    const copy = CS.getEmptyCopy(spot) || {};
    return {
      heading: copy.title || spot.name,
      body: copy.body || "",
      cta: copy.cta || "Continue",
    };
  }

  function applyDefaults(spot) {
    const copy = defaultsFor(spot);
    state.heading = copy.heading;
    state.body = copy.body;
    state.cta = copy.cta;
    state.customCopy = false;
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function previewTrigger(motion) {
    if (motion === "none" || motion === "always") return motion;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "none";
    return "always";
  }

  function currentSvg(width, height, trigger) {
    return CS.renderSpot(currentSpot(), {
      accent: state.accent,
      theme: themeFor(state.variant, state.theme),
      variant: state.variant,
      trigger: trigger || state.motion,
      width: width || 280,
      height: height || 210,
      scopeId: "play-" + state.spotId + "-" + state.variant,
    });
  }

  function previewSurface() {
    return themeFor(state.variant, state.theme) === "dark" ? "#0b1220" : "#f8fafc";
  }

  function playgroundUrl() {
    const params = new URLSearchParams();
    params.set("spot", state.spotId);
    if (state.variant !== CS.DEFAULT_VARIANT) params.set("variant", state.variant);
    if (state.accent.toLowerCase() !== "#2563eb") params.set("accent", state.accent);
    if (state.theme === "dark") params.set("theme", "dark");
    if (state.customCopy) {
      params.set("heading", state.heading);
      params.set("body", state.body);
      params.set("cta", state.cta);
    }
    return location.origin + location.pathname + "?" + params.toString();
  }

  function writeUrl() {
    history.replaceState(null, "", playgroundUrl().replace(location.origin, ""));
  }

  function readUrl() {
    const params = new URLSearchParams(location.search);
    const spot = params.get("spot");
    if (spot && CS.getSpot(spot)) state.spotId = spot;
    if (params.get("variant")) state.variant = CS.normalizeVariant(params.get("variant"));
    const accent = params.get("accent");
    if (accent) state.accent = accent.startsWith("#") ? accent : "#" + accent;
    if (params.get("theme") === "dark") state.theme = "dark";
    applyDefaults(currentSpot());
    if (params.has("heading") || params.has("body") || params.has("cta")) {
      if (params.has("heading")) state.heading = params.get("heading");
      if (params.has("body")) state.body = params.get("body");
      if (params.has("cta")) state.cta = params.get("cta");
      state.customCopy = true;
    }
  }

  function htmlPage() {
    const theme = themeFor(state.variant, state.theme);
    const bg = theme === "dark" ? "#0b1220" : "#f8fafc";
    const text = theme === "dark" ? "#f8fafc" : "#0f172a";
    const muted = theme === "dark" ? "#94a3b8" : "#64748b";
    return [
      "<!doctype html>",
      '<html lang="en">',
      "<head>",
      '  <meta charset="utf-8" />',
      '  <meta name="viewport" content="width=device-width, initial-scale=1" />',
      "  <title>" + escapeHtml(state.heading) + "</title>",
      "  <style>",
      "    body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: Inter, system-ui, sans-serif; background: " + bg + "; color: " + text + "; }",
      "    .empty { text-align: center; padding: 32px; }",
      "    h1 { margin: 12px 0 8px; font-size: 22px; }",
      "    p { margin: 0 0 16px; color: " + muted + "; max-width: 320px; }",
      "    button { background: " + state.accent + "; color: #fff; border: 0; border-radius: 8px; padding: 8px 14px; font-weight: 600; }",
      "  </style>",
      "</head>",
      "<body>",
      '  <div class="empty">',
      '    <script type="module" src="' + CDN + '"></script>',
      '    <craft-spot name="' + state.spotId + '" variant="' + state.variant + '" accent="' + state.accent + '" theme="' + theme + '" trigger="' + state.motion + '" width="240" height="180"></craft-spot>',
      "    <h1>" + escapeHtml(state.heading) + "</h1>",
      "    <p>" + escapeHtml(state.body) + "</p>",
      "    <button type=\"button\">" + escapeHtml(state.cta) + "</button>",
      "  </div>",
      "</body>",
      "</html>",
    ].join("\n");
  }

  function reactEmptyState() {
    return CS.buildSnippet(currentSpot(), "react", {
      accent: state.accent,
      variant: state.variant,
      theme: themeFor(state.variant, state.theme),
      trigger: state.motion,
      copy: { title: state.heading, body: state.body, cta: state.cta },
    });
  }

  async function copyText(btn, text) {
    await navigator.clipboard.writeText(text);
    const orig = btn.textContent;
    btn.textContent = "Copied";
    setTimeout(() => { btn.textContent = orig; }, 1200);
  }

  function downloadBlob(name, blob) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
  }

  let pickerHasRevealed = false;

  function renderResults(options = {}) {
    const matches = CS.searchSpots(state.query);
    const previousScroll = $("spotResults").scrollTop;
    if (!String(state.query || "").trim() && !matches.some((spot) => spot.id === state.spotId)) {
      const selected = CS.getSpot(state.spotId);
      if (selected) matches.unshift(selected);
    }
    const meta = CS.getStyleMeta(state.variant);
    const darkThumb = state.variant === "linear-micro-ui" || state.variant === "monochrome-glass";
    const thumbStyle = darkThumb ? ' style="background:' + meta.bgDark + '"' : "";
    const results = $("spotResults");
    if (!matches.length) {
      const copy = CS.getEmptyCopy(CS.getSpot("no-results")) || {};
      const darkNative = meta.surface === "dark";
      const panelBg = state.variant === "monochrome-glass"
        ? "radial-gradient(circle at 50% 46%, #242834 0%, #141720 58%, #0E1016 100%)"
        : (darkNative ? meta.bgDark : meta.bgLight);
      const svg = CS.renderSpot(CS.getSpot("no-results"), {
        accent: state.accent,
        theme: themeFor(state.variant, state.theme),
        variant: state.variant,
        trigger: "none",
        width: 120,
        height: 90,
        scopeId: "pick-empty-" + state.variant,
      });
      results.classList.add("is-empty");
      results.innerHTML =
        '<div class="picker-empty' + (darkNative ? " is-dark" : " is-light") + '" id="pickerEmpty" style="background:' + panelBg + '">' +
        svg +
        "<h3 id=\"pickerEmptyTitle\">" + escapeHtml(copy.title || "No results") + "</h3>" +
        "<p id=\"pickerEmptyBody\">" + escapeHtml(copy.body || "") + "</p>" +
        '<button class="btn btn-primary" type="button" id="clearPickerBtn">' + escapeHtml(copy.cta || "Clear filters") + "</button>" +
        "</div>";
      $("clearPickerBtn").onclick = () => {
        state.query = "";
        $("searchInput").value = "";
        renderResults();
        $("searchInput").focus();
      };
      return;
    }
    results.classList.remove("is-empty");
    results.innerHTML = CS.CATEGORIES.map((category) => {
      const group = matches.filter((spot) => spot.category === category.id);
      if (!group.length) return "";
      return '<div class="picker-group-label">' + escapeHtml(category.name) + "</div>" + group.map((spot) => {
        const svg = CS.renderSpot(spot, {
          accent: state.accent,
          theme: themeFor(state.variant, state.theme),
          variant: state.variant,
          trigger: "none",
          width: 56,
          height: 42,
          scopeId: "pick-" + spot.id + "-" + state.variant,
        });
        return '<button type="button" role="option" aria-label="' + escapeHtml(spot.name) + '" aria-selected="' + (spot.id === state.spotId ? "true" : "false") + '" class="' + (spot.id === state.spotId ? "active" : "") + '" data-id="' + spot.id + '"><span class="spot-thumb" aria-hidden="true"' + thumbStyle + ">" + svg + '</span><span class="spot-label"><strong>' + escapeHtml(spot.name) + '</strong><span>' + escapeHtml(spot.id) + "</span></span></button>";
      }).join("");
    }).join("");
    results.querySelectorAll("button[data-id]").forEach((btn) => {
      btn.onclick = () => selectSpot(btn.dataset.id);
    });
    if (!pickerHasRevealed) {
      revealSelectedInPicker();
      pickerHasRevealed = true;
    } else if (options.preserveScroll) {
      results.scrollTop = previousScroll;
    }
  }

  function revealSelectedInPicker() {
    const list = $("spotResults");
    const selected = list.querySelector('button[data-id="' + state.spotId + '"]');
    if (!selected) return;
    const listBox = list.getBoundingClientRect();
    const itemBox = selected.getBoundingClientRect();
    if (itemBox.top >= listBox.top && itemBox.bottom <= listBox.bottom) return;
    list.scrollTop += itemBox.top - listBox.top - 8;
  }

  function selectSpot(id) {
    if (!CS.getSpot(id)) return;
    state.spotId = id;
    applyDefaults(currentSpot());
    writeUrl();
    render();
  }

  function moveResultFocus(delta) {
    const buttons = [...$("spotResults").querySelectorAll("button[data-id]")];
    if (!buttons.length) return;
    const current = buttons.findIndex((btn) => btn === document.activeElement);
    const next = current < 0 ? (delta > 0 ? 0 : buttons.length - 1) : Math.max(0, Math.min(buttons.length - 1, current + delta));
    buttons[next].focus();
  }

  function render() {
    const spot = currentSpot();
    const meta = CS.getStyleMeta(state.variant);
    const effTheme = themeFor(state.variant, state.theme);
    document.documentElement.style.setProperty("--accent", state.accent);
    document.body.classList.toggle("dark-preview", effTheme === "dark");
    $("spotHost").innerHTML = currentSvg(280, 210, previewTrigger(state.motion));
    $("previewHeading").textContent = state.heading;
    $("previewBody").textContent = state.body;
    $("previewCta").textContent = state.cta;
    $("frameTitle").textContent = spot.name;
    $("spotMeta").textContent = spot.id + " · " + state.variant;
    $("headingInput").value = state.heading;
    $("bodyInput").value = state.body;
    $("ctaInput").value = state.cta;
    $("styles").innerHTML = CS.STYLES.map((s) =>
      '<button type="button" class="style-btn' + (s.id === state.variant ? " active" : "") + '" data-v="' + s.id + '">' + s.name + "</button>"
    ).join("");
    $("styles").querySelectorAll("button").forEach((btn) => {
      btn.onclick = () => { state.variant = btn.dataset.v; writeUrl(); render(); };
    });
    $("swatches").innerHTML = Object.values(CS.PALETTES).map((p) =>
      '<button type="button" class="swatch' + (p.hex.toLowerCase() === state.accent.toLowerCase() ? " active" : "") + '" data-hex="' + p.hex + '" style="background:' + p.hex + '" title="' + p.name + '"></button>'
    ).join("") + '<input id="accentPicker" type="color" value="' + state.accent + '" title="Accent" />';
    $("swatches").querySelectorAll("[data-hex]").forEach((btn) => {
      btn.onclick = () => { state.accent = btn.dataset.hex; writeUrl(); render(); };
    });
    $("accentPicker").oninput = (e) => { state.accent = e.target.value; writeUrl(); render(); };
    $("themeBtn").textContent = state.theme === "dark" ? "Light surface" : "Dark surface";
    $("motionBar").querySelectorAll("button[data-motion]").forEach((btn) => btn.classList.toggle("active", btn.dataset.motion === state.motion));
    $("htmlSnippet").textContent = htmlPage();
    renderResults({ preserveScroll: pickerHasRevealed });
  }

  readUrl();
  $("searchInput").oninput = (e) => { state.query = e.target.value; renderResults(); };
  $("searchInput").onkeydown = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); moveResultFocus(1); }
    if (e.key === "ArrowUp") { e.preventDefault(); moveResultFocus(-1); }
    if (e.key === "Enter") {
      const first = $("spotResults").querySelector("button[data-id]");
      if (first) { e.preventDefault(); selectSpot(first.dataset.id); }
    }
  };
  $("spotResults").onkeydown = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); moveResultFocus(1); }
    if (e.key === "ArrowUp") { e.preventDefault(); moveResultFocus(-1); }
    if (e.key === "Enter" && e.target.dataset && e.target.dataset.id) {
      e.preventDefault();
      selectSpot(e.target.dataset.id);
    }
  };
  function markCustomCopy() {
    const defaults = defaultsFor(currentSpot());
    state.customCopy = state.heading !== defaults.heading || state.body !== defaults.body || state.cta !== defaults.cta;
    writeUrl();
  }
  $("headingInput").oninput = (e) => { state.heading = e.target.value; $("previewHeading").textContent = state.heading; $("htmlSnippet").textContent = htmlPage(); markCustomCopy(); };
  $("bodyInput").oninput = (e) => { state.body = e.target.value; $("previewBody").textContent = state.body; $("htmlSnippet").textContent = htmlPage(); markCustomCopy(); };
  $("ctaInput").oninput = (e) => { state.cta = e.target.value; $("previewCta").textContent = state.cta; $("htmlSnippet").textContent = htmlPage(); markCustomCopy(); };
  $("themeBtn").onclick = () => { state.theme = state.theme === "dark" ? "light" : "dark"; writeUrl(); render(); };
  $("motionBar").querySelectorAll("button[data-motion]").forEach((btn) => {
    btn.onclick = () => { state.motion = btn.dataset.motion; render(); };
  });
  $("copyHtmlBtn").onclick = (e) => copyText(e.currentTarget, htmlPage());
  $("copyReactBtn").onclick = (e) => copyText(e.currentTarget, reactEmptyState());
  $("copyLinkBtn").onclick = (e) => copyText(e.currentTarget, playgroundUrl());
  $("downloadSvgBtn").onclick = () => {
    downloadBlob(state.spotId + "-" + state.variant + ".svg", new Blob([currentSvg(240, 180, state.motion)], { type: "image/svg+xml;charset=utf-8" }));
  };
  $("downloadGifBtn").onclick = async () => {
    if (!window.CraftSpotsGif) return;
    const btn = $("downloadGifBtn");
    const theme = themeFor(state.variant, state.theme);
    btn.disabled = true;
    btn.textContent = "Encoding GIF…";
    try {
      await window.CraftSpotsGif.downloadEmptyStateGif({
        svgMarkup: CS.renderSpot(currentSpot(), {
          accent: state.accent,
          theme,
          variant: state.variant,
          trigger: "always",
          width: 280,
          height: 210,
          scopeId: "play-gif-" + state.spotId + "-" + state.variant,
        }),
        background: previewSurface(),
        theme,
        heading: state.heading,
        body: state.body,
        cta: state.cta,
        accent: state.accent,
        filename: state.spotId + "-" + state.variant + "-" + theme + "-empty.gif",
      });
    } finally {
      btn.disabled = false;
      btn.textContent = "Download GIF";
    }
  };
  render();
})();

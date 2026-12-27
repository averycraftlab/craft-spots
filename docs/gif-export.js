(function (global) {
  const WIDTH = 480;
  const HEIGHT = 360;
  const FRAME_MS = 100;
  const DURATION_MS = 2600;

  function parseRgb(color) {
    const hex = String(color || "#FFFFFF").trim();
    const clean = hex.replace("#", "");
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16),
      ];
    }
    return [255, 255, 255];
  }

  function stripReducedMotion(styleText) {
    return String(styleText || "").replace(/@media \(prefers-reduced-motion:reduce\)\{[^}]*\}/g, "");
  }

  function bakeFrame(svgEl) {
    const clone = svgEl.cloneNode(true);
    const srcEls = svgEl.querySelectorAll(".cs-anim");
    const dstEls = clone.querySelectorAll(".cs-anim");
    for (let i = 0; i < srcEls.length; i++) {
      const cs = getComputedStyle(srcEls[i]);
      if (cs.transform && cs.transform !== "none") dstEls[i].setAttribute("transform", cs.transform);
      dstEls[i].setAttribute("opacity", cs.opacity);
      if (cs.strokeDashoffset) dstEls[i].style.strokeDashoffset = cs.strokeDashoffset;
    }
    const style = clone.querySelector("style");
    if (style) {
      style.textContent =
        stripReducedMotion(style.textContent).replace(/animation:[^;}{]+/g, "animation:none") +
        "#" + clone.id + " .cs-anim{animation:none!important;transition:none!important}";
    }
    return new XMLSerializer().serializeToString(clone);
  }

  function loadSvgImage(markup) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Could not rasterize SVG frame"));
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(markup);
    });
  }

  async function captureFrames(svgMarkup, background) {
    const host = document.createElement("div");
    host.setAttribute("aria-hidden", "true");
    host.style.cssText = "position:fixed;left:-10000px;top:0;width:" + WIDTH + "px;height:" + HEIGHT + "px;pointer-events:none;";
    host.innerHTML = svgMarkup;
    document.body.appendChild(host);
    const svgEl = host.querySelector("svg");
    if (!svgEl) {
      host.remove();
      throw new Error("GIF export needs an SVG spot");
    }
    svgEl.setAttribute("width", String(WIDTH));
    svgEl.setAttribute("height", String(HEIGHT));
    const style = svgEl.querySelector("style");
    if (style) style.textContent = stripReducedMotion(style.textContent);

    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const anims = svgEl.getAnimations({ subtree: true });
    anims.forEach((anim) => anim.pause());

    const canvas = document.createElement("canvas");
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const frames = [];
    const frameCount = Math.round(DURATION_MS / FRAME_MS);
    try {
      for (let i = 0; i < frameCount; i++) {
        const time = i * FRAME_MS;
        anims.forEach((anim) => {
          anim.currentTime = time;
        });
        svgEl.getBoundingClientRect();
        const img = await loadSvgImage(bakeFrame(svgEl));
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.drawImage(img, 0, 0, WIDTH, HEIGHT);
        frames.push(ctx.getImageData(0, 0, WIDTH, HEIGHT).data);
      }
    } finally {
      host.remove();
    }
    return frames;
  }

  function medianCutPalette(frames, maxColors) {
    const sample = [];
    const step = 16;
    for (const data of frames) {
      for (let i = 0; i < data.length; i += 4 * step) {
        sample.push([data[i], data[i + 1], data[i + 2]]);
      }
    }
    const buckets = [sample];
    while (buckets.length < maxColors) {
      let best = -1;
      let bestRange = -1;
      let bestChannel = 0;
      for (let b = 0; b < buckets.length; b++) {
        const bucket = buckets[b];
        if (bucket.length < 2) continue;
        const min = [255, 255, 255];
        const max = [0, 0, 0];
        for (const px of bucket) {
          for (let c = 0; c < 3; c++) {
            if (px[c] < min[c]) min[c] = px[c];
            if (px[c] > max[c]) max[c] = px[c];
          }
        }
        for (let c = 0; c < 3; c++) {
          const range = max[c] - min[c];
          if (range > bestRange) {
            bestRange = range;
            best = b;
            bestChannel = c;
          }
        }
      }
      if (best < 0 || bestRange <= 0) break;
      const bucket = buckets[best];
      bucket.sort((a, b) => a[bestChannel] - b[bestChannel]);
      const mid = Math.floor(bucket.length / 2);
      buckets.splice(best, 1, bucket.slice(0, mid), bucket.slice(mid));
    }
    const palette = buckets.map((bucket) => {
      const sum = [0, 0, 0];
      for (const px of bucket) {
        sum[0] += px[0];
        sum[1] += px[1];
        sum[2] += px[2];
      }
      const n = Math.max(bucket.length, 1);
      return [Math.round(sum[0] / n), Math.round(sum[1] / n), Math.round(sum[2] / n)];
    });
    while (palette.length < 2) palette.push(palette[0] || [0, 0, 0]);
    while (palette.length < maxColors) palette.push([0, 0, 0]);
    return palette.slice(0, maxColors);
  }

  function nearestIndex(palette, r, g, b, cache) {
    const key = ((r & 0xf8) << 8) | ((g & 0xfc) << 3) | (b >> 3);
    const hit = cache[key];
    if (hit !== undefined) return hit;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < palette.length; i++) {
      const pr = palette[i][0] - r;
      const pg = palette[i][1] - g;
      const pb = palette[i][2] - b;
      const dist = pr * pr + pg * pg + pb * pb;
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    cache[key] = best;
    return best;
  }

  function lzwEncode(indices, minCodeSize) {
    const clear = 1 << minCodeSize;
    const eoi = clear + 1;
    let codeSize = minCodeSize + 1;
    let nextCode = eoi + 1;
    let dict = new Map();
    const bytes = [];
    let buf = 0;
    let bits = 0;
    const write = (code) => {
      buf |= code << bits;
      bits += codeSize;
      while (bits >= 8) {
        bytes.push(buf & 255);
        buf >>= 8;
        bits -= 8;
      }
    };
    const reset = () => {
      dict = new Map();
      nextCode = eoi + 1;
      codeSize = minCodeSize + 1;
    };
    write(clear);
    let w = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = w + "," + k;
      if (dict.has(key)) {
        w = dict.get(key);
      } else {
        write(w);
        if (nextCode < 4096) {
          dict.set(key, nextCode++);
          if (nextCode === (1 << codeSize) + 1 && codeSize < 12) codeSize++;
        } else {
          write(clear);
          reset();
        }
        w = k;
      }
    }
    write(w);
    write(eoi);
    if (bits > 0) bytes.push(buf & 255);
    return bytes;
  }

  function writeSubBlocks(out, data) {
    for (let i = 0; i < data.length; i += 255) {
      const chunk = data.slice(i, i + 255);
      out.push(chunk.length, ...chunk);
    }
    out.push(0);
  }

  function encodeGif(frames, width, height, delayCs) {
    const palette = medianCutPalette(frames, 256);
    const cache = [];
    const indexed = frames.map((data) => {
      const pixels = new Uint8Array(width * height);
      for (let i = 0, p = 0; i < data.length; i += 4, p++) {
        pixels[p] = nearestIndex(palette, data[i], data[i + 1], data[i + 2], cache);
      }
      return pixels;
    });

    const out = [];
    const pushStr = (s) => {
      for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
    };
    const push16 = (n) => {
      out.push(n & 255, (n >> 8) & 255);
    };

    pushStr("GIF89a");
    push16(width);
    push16(height);
    out.push(0xf7, 0, 0);
    for (let i = 0; i < 256; i++) {
      const c = palette[i] || [0, 0, 0];
      out.push(c[0], c[1], c[2]);
    }
    out.push(0x21, 0xff, 0x0b);
    pushStr("NETSCAPE2.0");
    out.push(0x03, 0x01, 0x00, 0x00, 0x00);

    for (const pixels of indexed) {
      out.push(0x21, 0xf9, 0x04, 0x04, delayCs & 255, (delayCs >> 8) & 255, 0x00, 0x00);
      out.push(0x2c);
      push16(0);
      push16(0);
      push16(width);
      push16(height);
      out.push(0);
      out.push(8);
      writeSubBlocks(out, lzwEncode(pixels, 8));
    }
    out.push(0x3b);
    return new Uint8Array(out);
  }

  async function renderSpotGif(svgMarkup, background) {
    const frames = await captureFrames(svgMarkup, background || "#FFFFFF");
    const delayCs = Math.max(2, Math.round(FRAME_MS / 10));
    return encodeGif(frames, WIDTH, HEIGHT, delayCs);
  }

  async function downloadSpotGif(options) {
    const bytes = await renderSpotGif(options.svgMarkup, options.background);
    const blob = new Blob([bytes], { type: "image/gif" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = options.filename || "spot.gif";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    return blob;
  }

  global.CraftSpotsGif = {
    WIDTH,
    HEIGHT,
    parseRgb,
    renderSpotGif,
    downloadSpotGif,
  };
})(window);

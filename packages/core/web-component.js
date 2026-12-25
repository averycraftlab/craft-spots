import { renderSpotById, DEFAULT_VARIANT } from "./index.js";

export class CraftSpotElement extends HTMLElement {
  static get observedAttributes() {
    return ["name", "accent", "theme", "variant", "trigger", "width", "height"];
  }
  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    this.render();
  }
  render() {
    const name = this.getAttribute("name") || "ai-thinking";
    const accent = this.getAttribute("accent") || "#2563EB";
    const theme = this.getAttribute("theme") || "auto";
    const variant = this.getAttribute("variant") || DEFAULT_VARIANT;
    const trigger = this.getAttribute("trigger") || "hover";
    const width = this.getAttribute("width") || 240;
    const height = this.getAttribute("height") || 180;
    try {
      this.innerHTML = renderSpotById(name, { accent, theme, variant, trigger, width, height });
    } catch (err) {
      this.textContent = String(err.message || err);
    }
  }
}

export function defineCraftSpot(tagName = "craft-spot") {
  if (typeof customElements !== "undefined" && !customElements.get(tagName)) {
    customElements.define(tagName, CraftSpotElement);
  }
}

defineCraftSpot();

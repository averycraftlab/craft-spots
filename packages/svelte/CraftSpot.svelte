<script>
  import { renderSpotById, DEFAULT_VARIANT } from "../core/index.js";

  let {
    name = "ai-thinking",
    accent = "#2563EB",
    theme = "auto",
    variant = DEFAULT_VARIANT,
    trigger = "hover",
    width = 240,
    height = 180,
    class: className = "",
  } = $props();

  let svg = $derived(renderSpotById(name, { accent, theme, variant, trigger, width, height, className }));
</script>

<span style="display:inline-block;line-height:0">{@html svg}</span>

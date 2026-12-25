<script>
  import { renderSpotById } from "../core/index.js";

  let {
    name = "ai-thinking",
    accent = "#6366F1",
    theme = "auto",
    variant = "layered",
    trigger = "hover",
    width = 240,
    height = 180,
    class: className = "",
  } = $props();

  let svg = $derived(renderSpotById(name, { accent, theme, variant, trigger, width, height, className }));
</script>

<span style="display:inline-block;line-height:0">{@html svg}</span>

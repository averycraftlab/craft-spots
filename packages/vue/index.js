import { defineComponent, h } from "vue";
import { renderSpotById, DEFAULT_VARIANT } from "../core/index.js";

export const CraftSpot = defineComponent({
  name: "CraftSpot",
  props: {
    name: { type: String, required: true },
    accent: { type: String, default: "#2563EB" },
    theme: { type: String, default: "auto" },
    variant: { type: String, default: DEFAULT_VARIANT },
    trigger: { type: String, default: "hover" },
    width: { type: [Number, String], default: 240 },
    height: { type: [Number, String], default: 180 },
  },
  setup(props) {
    return () =>
      h("span", {
        style: { display: "inline-block", lineHeight: 0 },
        innerHTML: renderSpotById(props.name, {
          accent: props.accent,
          theme: props.theme,
          variant: props.variant,
          trigger: props.trigger,
          width: props.width,
          height: props.height,
        }),
      });
  },
});

export default CraftSpot;

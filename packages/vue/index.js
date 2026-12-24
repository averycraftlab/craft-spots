import { defineComponent, h } from "vue";
import { renderSpotById } from "../core/index.js";

export const CraftSpot = defineComponent({
  name: "CraftSpot",
  props: {
    name: { type: String, required: true },
    accent: { type: String, default: "#6366F1" },
    theme: { type: String, default: "auto" },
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
          trigger: props.trigger,
          width: props.width,
          height: props.height,
        }),
      });
  },
});

export default CraftSpot;

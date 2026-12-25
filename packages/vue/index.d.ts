import type { DefineComponent } from "vue";
import type { SpotId, SpotTheme, SpotTrigger, SpotVariant } from "../core/index.js";

export interface CraftSpotVueProps {
  name: SpotId;
  accent?: string;
  theme?: SpotTheme;
  variant?: SpotVariant;
  trigger?: SpotTrigger;
  width?: number | string;
  height?: number | string;
}

export const CraftSpot: DefineComponent<CraftSpotVueProps>;
export default CraftSpot;

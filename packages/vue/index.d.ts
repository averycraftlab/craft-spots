import type { DefineComponent } from "vue";
import type { SpotId, SpotTheme, SpotTrigger } from "../core/index.js";

export interface CraftSpotVueProps {
  name: SpotId;
  accent?: string;
  theme?: SpotTheme;
  trigger?: SpotTrigger;
  width?: number | string;
  height?: number | string;
}

export const CraftSpot: DefineComponent<CraftSpotVueProps>;
export default CraftSpot;

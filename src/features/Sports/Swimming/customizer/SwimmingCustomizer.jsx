import { SportCustomizerView } from "../../_shared/SportCustomizerView";
import { swimmingConfig } from "../data/swimmingConfig";

export function SwimmingCustomizer() {
  return <SportCustomizerView sportConfig={swimmingConfig} />;
}

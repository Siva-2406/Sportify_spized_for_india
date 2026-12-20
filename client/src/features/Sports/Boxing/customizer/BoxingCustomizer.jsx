import { SportCustomizerView } from "../../_shared/SportCustomizerView";
import { boxingConfig } from "../data/boxingConfig";

export function BoxingCustomizer() {
  return <SportCustomizerView sportConfig={boxingConfig} />;
}

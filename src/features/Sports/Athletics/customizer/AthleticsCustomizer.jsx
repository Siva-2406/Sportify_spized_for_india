import { SportCustomizerView } from "../../_shared/SportCustomizerView";
import { athleticsConfig } from "../data/athleticsConfig";

export function AthleticsCustomizer() {
  return <SportCustomizerView sportConfig={athleticsConfig} />;
}

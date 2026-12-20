import { SportCustomizerView } from "../../_shared/SportCustomizerView";
import { basketballConfig } from "../data/basketballConfig";

export function BasketballCustomizer() {
  return <SportCustomizerView sportConfig={basketballConfig} />;
}

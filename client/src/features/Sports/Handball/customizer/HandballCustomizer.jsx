import { SportCustomizerView } from "../../_shared/SportCustomizerView";
import { handballConfig } from "../data/handballConfig";

export function HandballCustomizer() {
  return <SportCustomizerView sportConfig={handballConfig} />;
}

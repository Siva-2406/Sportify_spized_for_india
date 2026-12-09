import { SportCustomizerView } from "../../_shared/SportCustomizerView";
import { badmintonConfig } from "../data/badmintonConfig";

export function BadmintonCustomizer() {
  return <SportCustomizerView sportConfig={badmintonConfig} />;
}

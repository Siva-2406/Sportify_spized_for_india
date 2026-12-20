import { SportCustomizerView } from "../../_shared/SportCustomizerView";
import { cricketConfig } from "../data/cricketConfig";

export function CricketCustomizer() {
  return <SportCustomizerView sportConfig={cricketConfig} />;
}

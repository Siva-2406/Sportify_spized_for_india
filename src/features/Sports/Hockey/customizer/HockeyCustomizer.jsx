import { SportCustomizerView } from "../../_shared/SportCustomizerView";
import { hockeyConfig } from "../data/hockeyConfig";

export function HockeyCustomizer() {
  return <SportCustomizerView sportConfig={hockeyConfig} />;
}

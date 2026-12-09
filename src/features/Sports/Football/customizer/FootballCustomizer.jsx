import { SportCustomizerView } from "../../_shared/SportCustomizerView";
import { footballConfig } from "../data/footballConfig";

export function FootballCustomizer() {
  return <SportCustomizerView sportConfig={footballConfig} />;
}

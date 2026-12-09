import { SportCustomizerView } from "../../_shared/SportCustomizerView";
import { tennisConfig } from "../data/tennisConfig";

export function TennisCustomizer() {
  return <SportCustomizerView sportConfig={tennisConfig} />;
}

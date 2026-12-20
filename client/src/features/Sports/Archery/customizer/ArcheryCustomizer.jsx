import { SportCustomizerView } from "../../_shared/SportCustomizerView";
import { archeryConfig } from "../data/archeryConfig";

export function ArcheryCustomizer() {
  return <SportCustomizerView sportConfig={archeryConfig} />;
}

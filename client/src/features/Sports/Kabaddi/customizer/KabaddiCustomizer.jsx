import { SportCustomizerView } from "../../_shared/SportCustomizerView";
import { kabaddiConfig } from "../data/kabaddiConfig";

export function KabaddiCustomizer() {
  return <SportCustomizerView sportConfig={kabaddiConfig} />;
}

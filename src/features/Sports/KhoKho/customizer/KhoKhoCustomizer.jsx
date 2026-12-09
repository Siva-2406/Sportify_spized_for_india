import { SportCustomizerView } from "../../_shared/SportCustomizerView";
import { khoKhoConfig } from "../data/khoKhoConfig";

export function KhoKhoCustomizer() {
  return <SportCustomizerView sportConfig={khoKhoConfig} />;
}

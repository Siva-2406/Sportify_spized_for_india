import { SportCategoryView } from "../../_shared/SportCategoryView";
import { athleticsConfig } from "../data/athleticsConfig";

export function AthleticsPage() {
  return <SportCategoryView sportConfig={athleticsConfig} />;
}

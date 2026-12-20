import { SportCategoryView } from "../../_shared/SportCategoryView";
import { swimmingConfig } from "../data/swimmingConfig";

export function SwimmingPage() {
  return <SportCategoryView sportConfig={swimmingConfig} />;
}

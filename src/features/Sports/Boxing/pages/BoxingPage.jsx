import { SportCategoryView } from "../../_shared/SportCategoryView";
import { boxingConfig } from "../data/boxingConfig";

export function BoxingPage() {
  return <SportCategoryView sportConfig={boxingConfig} />;
}

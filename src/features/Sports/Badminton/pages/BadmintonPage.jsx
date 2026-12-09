import { SportCategoryView } from "../../_shared/SportCategoryView";
import { badmintonConfig } from "../data/badmintonConfig";

export function BadmintonPage() {
  return <SportCategoryView sportConfig={badmintonConfig} />;
}

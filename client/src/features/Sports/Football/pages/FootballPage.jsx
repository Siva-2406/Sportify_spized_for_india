import { SportCategoryView } from "../../_shared/SportCategoryView";
import { footballConfig } from "../data/footballConfig";

export function FootballPage() {
  return <SportCategoryView sportConfig={footballConfig} />;
}

import { SportCategoryView } from "../../_shared/SportCategoryView";
import { hockeyConfig } from "../data/hockeyConfig";

export function HockeyPage() {
  return <SportCategoryView sportConfig={hockeyConfig} />;
}

import { SportCategoryView } from "../../_shared/SportCategoryView";
import { tennisConfig } from "../data/tennisConfig";

export function TennisPage() {
  return <SportCategoryView sportConfig={tennisConfig} />;
}

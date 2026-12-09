import { SportCategoryView } from "../../_shared/SportCategoryView";
import { volleyballConfig } from "../data/volleyballConfig";

export function VolleyballPage() {
  return <SportCategoryView sportConfig={volleyballConfig} />;
}

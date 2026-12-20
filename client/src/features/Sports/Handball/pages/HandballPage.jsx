import { SportCategoryView } from "../../_shared/SportCategoryView";
import { handballConfig } from "../data/handballConfig";

export function HandballPage() {
  return <SportCategoryView sportConfig={handballConfig} />;
}

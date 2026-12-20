import { SportCategoryView } from "../../_shared/SportCategoryView";
import { basketballConfig } from "../data/basketballConfig";

export function BasketballPage() {
  return <SportCategoryView sportConfig={basketballConfig} />;
}

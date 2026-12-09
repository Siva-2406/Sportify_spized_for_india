import { SportCategoryView } from "../../_shared/SportCategoryView";
import { cricketConfig } from "../data/cricketConfig";

export function CricketPage() {
  return <SportCategoryView sportConfig={cricketConfig} />;
}

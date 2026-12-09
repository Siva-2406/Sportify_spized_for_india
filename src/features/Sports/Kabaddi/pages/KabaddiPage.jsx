import { SportCategoryView } from "../../_shared/SportCategoryView";
import { kabaddiConfig } from "../data/kabaddiConfig";

export function KabaddiPage() {
  return <SportCategoryView sportConfig={kabaddiConfig} />;
}

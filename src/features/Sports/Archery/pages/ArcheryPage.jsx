import { SportCategoryView } from "../../_shared/SportCategoryView";
import { archeryConfig } from "../data/archeryConfig";

export function ArcheryPage() {
  return <SportCategoryView sportConfig={archeryConfig} />;
}

import { SportCategoryView } from "../../_shared/SportCategoryView";
import { khoKhoConfig } from "../data/khoKhoConfig";

export function KhoKhoPage() {
  return <SportCategoryView sportConfig={khoKhoConfig} />;
}

import { SportCategoryView } from "../../_shared/SportCategoryView";
import { chessConfig } from "../data/chessConfig";

export function ChessPage() {
  return <SportCategoryView sportConfig={chessConfig} />;
}

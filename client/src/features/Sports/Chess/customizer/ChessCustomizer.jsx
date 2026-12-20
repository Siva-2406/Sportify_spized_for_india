import { SportCustomizerView } from "../../_shared/SportCustomizerView";
import { chessConfig } from "../data/chessConfig";

export function ChessCustomizer() {
  return <SportCustomizerView sportConfig={chessConfig} />;
}

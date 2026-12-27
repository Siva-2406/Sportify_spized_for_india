// Crisp single-stroke vector glyphs on a 20x28 grid so SVG stroke-dashoffset draws legible handwriting
// and drives the animated pen tip accurately across each letter.
const GLYPH_MAP = {
  A: { w: 20, d: "M2 26 L10 2 L18 26 M5 17 H15" },
  B: { w: 19, d: "M3 26 V2 H12 C16 2 17 6 17 8 C17 11 15 13 11 13 H3 M11 13 C16 13 18 16 18 19 C18 23 15 26 11 26 H3" },
  C: { w: 19, d: "M17 7 C15 3 12 2 9 2 C4 2 2 6 2 14 C2 22 4 26 9 26 C13 26 15 24 17 21" },
  D: { w: 19, d: "M3 26 V2 H10 C15 2 18 6 18 14 C18 22 15 26 10 26 H3" },
  E: { w: 17, d: "M16 2 H3 V26 H16 M3 14 H14" },
  F: { w: 16, d: "M15 2 H3 V26 M3 14 H13" },
  G: { w: 20, d: "M17 7 C15 3 12 2 9 2 C4 2 2 6 2 14 C2 22 4 26 10 26 C15 26 18 23 18 17 V14 H11" },
  H: { w: 19, d: "M3 2 V26 M16 2 V26 M3 14 H16" },
  I: { w: 11, d: "M2 2 H9 M5.5 2 V26 M2 26 H9" },
  K: { w: 19, d: "M3 2 V26 M16 2 L3 14 L17 26" },
  M: { w: 22, d: "M2 26 V2 L11 16 L20 2 V26" },
  N: { w: 19, d: "M3 26 V2 L16 26 V2" },
  O: { w: 20, d: "M10 2 C4 2 2 7 2 14 C2 21 4 26 10 26 C16 26 18 21 18 14 C18 7 16 2 10 2 Z" },
  P: { w: 18, d: "M3 26 V2 H12 C16 2 17 5 17 8.5 C17 12 15 15 11 15 H3" },
  R: { w: 19, d: "M3 26 V2 H12 C16 2 17 5 17 8.5 C17 12 15 14 11 14 H3 M11 14 L17 26" },
  S: { w: 18, d: "M16 6 C14 3 11 2 8 2 C4 2 2 4.5 2 8 C2 11.5 5 13 9 14 C14 15 17 17 17 20.5 C17 24 14 26 9 26 C5 26 3 24 2 21" },
  T: { w: 18, d: "M1 2 H17 M9 2 V26" },
  U: { w: 19, d: "M3 2 V17 C3 23 6 26 9.5 26 C13 26 16 23 16 17 V2" },
  Y: { w: 19, d: "M2 2 L9.5 14 L17 2 M9.5 14 V26" },
  Z: { w: 18, d: "M2 2 H16 L2 26 H16" },
  "3": { w: 18, d: "M3 6 C5 3 8 2 10 2 C14 2 16 4.5 16 8 C16 11 13.5 13 9 13.5 C14 14 16.5 16.5 16.5 20 C16.5 23.5 13.5 26 9.5 26 C6.5 26 4 24.5 2.5 22" },
  " ": { w: 11, d: "" }
};

export function buildStrokeLineLayout(text, { scale = 1, letterGap = 6, startY = 0 } = {}) {
  let cursorX = 0;
  const glyphs = [];

  for (const ch of text.toUpperCase()) {
    const def = GLYPH_MAP[ch] || GLYPH_MAP[" "];
    if (def.d) {
      glyphs.push({
        char: ch,
        x: cursorX,
        y: startY,
        w: def.w * scale,
        scale,
        d: def.d
      });
    }
    cursorX += (def.w + letterGap) * scale;
  }

  return {
    text,
    width: Math.max(0, cursorX - letterGap * scale),
    height: 28 * scale,
    glyphs
  };
}

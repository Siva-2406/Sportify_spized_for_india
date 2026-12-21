import * as THREE from "three";
import type {
  GarmentArchetype,
  LogoLayer,
  LogoPlacementSlot,
  PatternId,
  TextConfig
} from "../../types/garment.types";

export const PATTERN_LIBRARY: Array<{ id: PatternId; label: string }> = [
  { id: "solid", label: "Solid" },
  { id: "stripes", label: "Vertical Stripes" },
  { id: "horizontal", label: "Horizontal Stripes" },
  { id: "pinstripes", label: "Pinstripes" },
  { id: "diagonal", label: "Diagonal Stripes" },
  { id: "chevron", label: "Chevron" },
  { id: "gradient", label: "Linear Gradient" },
  { id: "radialGradient", label: "Radial Gradient" },
  { id: "twoToneSplit", label: "Two-Tone Split" },
  { id: "colorBlocks", label: "Colour Blocks" },
  { id: "checks", label: "Checks / Gingham" },
  { id: "argyle", label: "Diamonds / Argyle" },
  { id: "triangles", label: "Triangles Geometric" },
  { id: "hexagons", label: "Hexagons" },
  { id: "dotted", label: "Dots / Halftone" },
  { id: "wave", label: "Waves" },
  { id: "zigzag", label: "Zigzag" },
  { id: "camo", label: "Camouflage" },
  { id: "digitalPixel", label: "Digital Pixel" },
  { id: "brushSplatter", label: "Brush Splatter" },
  // Legacy sport-specific presets (kept for saved-design compatibility)
  { id: "geometric", label: "Geometric Facets" },
  { id: "abstract", label: "Abstract Motion" },
  { id: "grid", label: "Court Grid" },
  { id: "speedlines", label: "Speed Lines" },
  { id: "chessboard", label: "Chessboard Squares" },
  { id: "target", label: "Archery Target Rings" },
  { id: "lightning", label: "Kabaddi Lightning" },
  { id: "tricolour", label: "Tricolour Sash" }
];

function drawPattern(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  patternId: PatternId | string,
  baseColor: string,
  secondaryColor: string,
  accentColor: string
) {
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  switch (patternId) {
    case "stripes": {
      ctx.fillStyle = secondaryColor;
      const stripeW = w / 12;
      for (let i = 0; i < 12; i += 2) {
        ctx.fillRect(i * stripeW, 0, stripeW * 0.55, h);
      }
      break;
    }
    case "horizontal": {
      ctx.fillStyle = secondaryColor;
      ctx.fillRect(0, h * 0.24, w, h * 0.14);
      ctx.fillStyle = accentColor;
      ctx.fillRect(0, h * 0.39, w, h * 0.04);
      ctx.fillRect(0, h * 0.2, w, h * 0.03);
      break;
    }
    case "diagonal": {
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.35);
      ctx.lineTo(w, h * 0.72);
      ctx.lineTo(w, h * 0.88);
      ctx.lineTo(0, h * 0.51);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = accentColor;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.53);
      ctx.lineTo(w, h * 0.9);
      ctx.lineTo(w, h * 0.96);
      ctx.lineTo(0, h * 0.59);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "gradient": {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, baseColor);
      grad.addColorStop(0.55, baseColor);
      grad.addColorStop(1, secondaryColor);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      break;
    }
    case "geometric": {
      ctx.fillStyle = secondaryColor;
      ctx.globalAlpha = 0.38;
      for (let y = 0; y < h; y += 128) {
        for (let x = 0; x < w; x += 128) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 128, y + 64);
          ctx.lineTo(x + 64, y + 128);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.fillStyle = accentColor;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.lineTo(w * 0.5, h * 0.55);
      ctx.lineTo(w, h * 0.72);
      ctx.lineTo(w, h * 0.8);
      ctx.lineTo(w * 0.5, h * 0.63);
      ctx.lineTo(0, h * 0.8);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "abstract": {
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 24;
      ctx.globalAlpha = 0.55;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(-40, h * (0.12 + i * 0.14));
        ctx.bezierCurveTo(
          w * 0.3,
          h * (0.04 + i * 0.12),
          w * 0.65,
          h * (0.28 + i * 0.14),
          w + 40,
          h * (0.1 + i * 0.15)
        );
        ctx.stroke();
      }
      break;
    }
    case "dotted": {
      ctx.fillStyle = secondaryColor;
      for (let y = 24; y < h; y += 36) {
        const radius = Math.max(2, (y / h) * 8);
        for (let x = 24; x < w; x += 36) {
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case "camo": {
      const shapes: Array<[number, number, number, number, string]> = [
        [0.15, 0.2, 0.25, 0.18, secondaryColor],
        [0.65, 0.25, 0.28, 0.16, accentColor],
        [0.35, 0.55, 0.32, 0.2, secondaryColor],
        [0.75, 0.7, 0.24, 0.2, secondaryColor],
        [0.12, 0.78, 0.28, 0.18, accentColor],
        [0.5, 0.12, 0.2, 0.14, accentColor]
      ];
      ctx.globalAlpha = 0.45;
      shapes.forEach(([cx, cy, rx, ry, col]) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(cx * w, cy * h, rx * w, ry * h, 0.4, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case "wave": {
      for (let band = 0; band < 5; band++) {
        ctx.fillStyle = band % 2 === 0 ? secondaryColor : accentColor;
        ctx.globalAlpha = 0.28 + band * 0.08;
        ctx.beginPath();
        const baseY = h * (0.35 + band * 0.12);
        ctx.moveTo(0, baseY);
        for (let x = 0; x <= w; x += 32) {
          ctx.lineTo(x, baseY + Math.sin((x / w) * Math.PI * 4 + band) * 28);
        }
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case "grid": {
      ctx.strokeStyle = secondaryColor;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 4;
      for (let x = 0; x < w; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      break;
    }
    case "speedlines": {
      ctx.fillStyle = secondaryColor;
      for (let i = 0; i < 9; i++) {
        const y = h * 0.18 + i * 68;
        ctx.globalAlpha = 0.25 + (i % 3) * 0.2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y - 90);
        ctx.lineTo(w, y - 62);
        ctx.lineTo(0, y + 28);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case "chessboard": {
      ctx.fillStyle = secondaryColor;
      ctx.globalAlpha = 0.35;
      const cell = w / 8;
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
          if ((row + col) % 2 === 0) {
            ctx.fillRect(col * cell, row * cell, cell, cell);
          }
        }
      }
      break;
    }
    case "target": {
      const cx = w * 0.5;
      const cy = h * 0.44;
      [0.42, 0.32, 0.22, 0.12].forEach((r, idx) => {
        ctx.strokeStyle = idx % 2 === 0 ? secondaryColor : accentColor;
        ctx.lineWidth = 14;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.arc(cx, cy, w * r, 0, Math.PI * 2);
        ctx.stroke();
      });
      break;
    }
    case "lightning": {
      ctx.fillStyle = secondaryColor;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.moveTo(w * 0.62, 0);
      ctx.lineTo(w * 0.28, h * 0.48);
      ctx.lineTo(w * 0.52, h * 0.48);
      ctx.lineTo(w * 0.34, h);
      ctx.lineTo(w * 0.74, h * 0.42);
      ctx.lineTo(w * 0.5, h * 0.42);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "tricolour": {
      ctx.fillStyle = "#FF671F";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.24);
      ctx.lineTo(w, h * 0.44);
      ctx.lineTo(w, h * 0.54);
      ctx.lineTo(0, h * 0.34);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.34);
      ctx.lineTo(w, h * 0.54);
      ctx.lineTo(w, h * 0.64);
      ctx.lineTo(0, h * 0.44);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#046A38";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.44);
      ctx.lineTo(w, h * 0.64);
      ctx.lineTo(w, h * 0.74);
      ctx.lineTo(0, h * 0.54);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "pinstripes": {
      ctx.fillStyle = secondaryColor;
      ctx.globalAlpha = 0.65;
      for (let x = 0; x < w; x += 28) {
        ctx.fillRect(x, 0, 3, h);
      }
      break;
    }
    case "chevron": {
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 26;
      for (let y = -40; y < h + 80; y += 96) {
        ctx.beginPath();
        ctx.moveTo(0, y + 48);
        ctx.lineTo(w / 2, y);
        ctx.lineTo(w, y + 48);
        ctx.stroke();
      }
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 8;
      ctx.globalAlpha = 0.85;
      for (let y = 8; y < h + 80; y += 96) {
        ctx.beginPath();
        ctx.moveTo(0, y + 48);
        ctx.lineTo(w / 2, y);
        ctx.lineTo(w, y + 48);
        ctx.stroke();
      }
      break;
    }
    case "radialGradient": {
      const rg = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.04, w * 0.5, h * 0.42, w * 0.65);
      rg.addColorStop(0, accentColor);
      rg.addColorStop(0.45, secondaryColor);
      rg.addColorStop(1, baseColor);
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);
      break;
    }
    case "twoToneSplit": {
      ctx.fillStyle = secondaryColor;
      ctx.fillRect(w * 0.5, 0, w * 0.5, h);
      ctx.fillStyle = accentColor;
      ctx.fillRect(w * 0.492, 0, w * 0.016, h);
      break;
    }
    case "colorBlocks": {
      ctx.fillStyle = secondaryColor;
      ctx.fillRect(0, 0, w, h * 0.28);
      ctx.fillStyle = accentColor;
      ctx.fillRect(0, h * 0.28, w, h * 0.08);
      ctx.fillStyle = secondaryColor;
      ctx.globalAlpha = 0.4;
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      break;
    }
    case "checks": {
      const cell = 64;
      ctx.fillStyle = secondaryColor;
      ctx.globalAlpha = 0.35;
      for (let y = 0; y < h; y += cell) {
        ctx.fillRect(0, y, w, cell / 2);
      }
      for (let x = 0; x < w; x += cell) {
        ctx.fillRect(x, 0, cell / 2, h);
      }
      break;
    }
    case "argyle": {
      const s = 96;
      ctx.fillStyle = secondaryColor;
      ctx.globalAlpha = 0.42;
      for (let y = 0; y < h + s; y += s) {
        for (let x = 0; x < w + s; x += s) {
          ctx.beginPath();
          ctx.moveTo(x, y - s / 2);
          ctx.lineTo(x + s / 2, y);
          ctx.lineTo(x, y + s / 2);
          ctx.lineTo(x - s / 2, y);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.strokeStyle = accentColor;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 2;
      for (let i = -h; i < w + h; i += s) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + h, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i - h, h);
        ctx.stroke();
      }
      break;
    }
    case "triangles": {
      const s = 88;
      for (let row = 0; row * s < h + s; row++) {
        for (let col = 0; col * s < w + s; col++) {
          ctx.fillStyle = (row + col) % 3 === 0 ? secondaryColor : accentColor;
          ctx.globalAlpha = (row + col) % 2 === 0 ? 0.32 : 0.16;
          ctx.beginPath();
          ctx.moveTo(col * s, row * s);
          ctx.lineTo(col * s + s, row * s);
          ctx.lineTo(col * s + s / 2, row * s + s);
          ctx.closePath();
          ctx.fill();
        }
      }
      break;
    }
    case "hexagons":
    case "honeycomb": {
      const r = 36;
      const dx = r * 1.5;
      const dy = r * Math.sqrt(3);
      ctx.strokeStyle = secondaryColor;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 3;
      for (let col = 0; col * dx < w + r; col++) {
        for (let row = 0; row * dy < h + r; row++) {
          const cx = col * dx;
          const cy = row * dy + (col % 2 === 1 ? dy / 2 : 0);
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const ang = (Math.PI / 3) * k;
            const px = cx + r * Math.cos(ang);
            const py = cy + r * Math.sin(ang);
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }
      break;
    }
    case "zigzag": {
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 10;
      ctx.globalAlpha = 0.65;
      for (let y = 32; y < h; y += 72) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 48) {
          const yy = (x / 48) % 2 === 0 ? y - 16 : y + 16;
          if (x === 0) ctx.moveTo(x, yy);
          else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
      break;
    }
    case "digitalPixel": {
      const size = 24;
      let seed = 1337;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let y = 0; y < h; y += size) {
        for (let x = 0; x < w; x += size) {
          const v = rand();
          if (v > 0.62) {
            ctx.fillStyle = v > 0.85 ? accentColor : secondaryColor;
            ctx.globalAlpha = 0.55;
            ctx.fillRect(x, y, size - 2, size - 2);
          }
        }
      }
      break;
    }
    case "brushSplatter": {
      let seed = 4242;
      const rand = () => {
        seed = (seed * 48271) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 65; i++) {
        ctx.fillStyle = i % 3 === 0 ? accentColor : secondaryColor;
        ctx.globalAlpha = 0.25 + rand() * 0.45;
        ctx.beginPath();
        ctx.arc(rand() * w, rand() * h, 6 + rand() * 34, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

function drawStyledText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: {
    fontSize: number;
    fontFamily: string;
    color: string;
    outlineColor: string;
    useOutline: boolean;
    bold: boolean;
    italic: boolean;
    align: CanvasTextAlign;
    rotationDeg?: number;
    maxWidth?: number;
  }
) {
  if (!text || !text.trim()) return;
  const {
    fontSize = 56,
    fontFamily = "Barlow Condensed, sans-serif",
    color = "#FFFFFF",
    outlineColor = "#0F172A",
    useOutline = true,
    bold = true,
    italic = false,
    align = "center",
    rotationDeg = 0,
    maxWidth = 760
  } = options;

  ctx.save();
  ctx.translate(x, y);
  if (rotationDeg) {
    ctx.rotate((rotationDeg * Math.PI) / 180);
  }
  ctx.font = `${italic ? "italic " : ""}${bold ? "800 " : "500 "}${fontSize}px ${fontFamily}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  if (useOutline) {
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = Math.max(4, fontSize * 0.08);
    ctx.lineJoin = "round";
    ctx.strokeText(text, 0, 0, maxWidth);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0, maxWidth);
  ctx.restore();
}

export interface SurfaceTextureParams {
  side: LogoPlacementSlot;
  baseColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  patternId?: PatternId | string;
  text?: Partial<TextConfig>;
  logos?: LogoLayer[];
  loadedImages?: Record<string, HTMLImageElement>;
  garmentType?: GarmentArchetype | string;
  collarStyle?: string;
  captainBar?: boolean;
  includePattern?: boolean;
}

export function createSurfaceCanvasTexture({
  side = "front",
  baseColor = "#06038D",
  secondaryColor = "#FF671F",
  accentColor = "#046A38",
  patternId = "diagonal",
  text = {},
  logos = [],
  loadedImages = {},
  garmentType = "jersey",
  collarStyle = "round",
  captainBar = false,
  includePattern = true
}: SurfaceTextureParams): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;

  const w = 1024;
  const h = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  if (includePattern) {
    drawPattern(ctx, w, h, patternId, baseColor, secondaryColor, accentColor);
  } else {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, w, h);
  }

  // Subtle contour garment seam lines & ambient vertical depth shading
  const shade = ctx.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, "rgba(255,255,255,0.06)");
  shade.addColorStop(0.55, "rgba(0,0,0,0.0)");
  shade.addColorStop(1, "rgba(0,0,0,0.14)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);

  // Tailored double-needle topstitch seam hint near edges
  ctx.save();
  ctx.strokeStyle = "rgba(15, 23, 42, 0.18)";
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 18, w - 44, h - 36);
  ctx.restore();

  const fontFamily = text.font || "Barlow Condensed, sans-serif";
  const textColor = text.colour || "#FFFFFF";
  const outlineColor = text.outlineColour || "#0F172A";
  const useOutline = text.outline !== false;
  const bold = text.bold !== false;
  const italic = Boolean(text.italic);
  const scale = Number(text.sizeScale) || 1;
  const align = text.align || "center";
  const anchorX = align === "left" ? w * 0.25 : align === "right" ? w * 0.75 : w * 0.5;

  const frontOffset = text.frontPlacement || { x: 0, y: 0, rotation: 0, scale: 1 };
  const backNameOffset = text.backNamePlacement || { x: 0, y: 0, rotation: 0, scale: 1 };
  const backNumOffset = text.backNumberPlacement || { x: 0, y: 0, rotation: 0, scale: 1 };

  const isBottoms = ["shorts", "trousers", "skirt", "jammers"].includes(garmentType);

  if (side === "front") {
    const fx = anchorX + (frontOffset.x / 100) * w;
    const fyShift = (frontOffset.y / 100) * h;
    const fScale = scale * (frontOffset.scale || 1);
    const isPoloCollar = collarStyle === "polo";
    const teamNameY = isPoloCollar ? 0.40 : 0.34;

    if (!isBottoms) {
      if (text.clubName) {
        drawStyledText(ctx, text.clubName.toUpperCase(), fx, h * 0.24 + fyShift, {
          fontSize: Math.round(34 * fScale),
          fontFamily,
          color: textColor,
          outlineColor,
          useOutline,
          bold,
          italic,
          align,
          rotationDeg: frontOffset.rotation || 0
        });
      }

      if (text.teamName) {
        drawStyledText(ctx, text.teamName.toUpperCase(), fx, h * teamNameY + fyShift, {
          fontSize: Math.round(68 * fScale),
          fontFamily,
          color: textColor,
          outlineColor,
          useOutline,
          bold,
          italic,
          align,
          rotationDeg: frontOffset.rotation || 0
        });
      }

      if (text.playerNumber && text.showFrontNumber !== false) {
        drawStyledText(ctx, String(text.playerNumber), fx, h * 0.53 + fyShift, {
          fontSize: Math.round(138 * fScale),
          fontFamily,
          color: textColor,
          outlineColor,
          useOutline,
          bold: true,
          italic,
          align,
          rotationDeg: frontOffset.rotation || 0
        });
      }

      if (captainBar) {
        ctx.fillStyle = textColor;
        ctx.fillRect(fx - w * 0.08, h * 0.64 + fyShift, w * 0.16, 12);
      }

      if (text.sponsorText) {
        drawStyledText(ctx, text.sponsorText.toUpperCase(), fx, h * 0.72 + fyShift, {
          fontSize: Math.round(36 * fScale),
          fontFamily,
          color: textColor,
          outlineColor,
          useOutline,
          bold: true,
          italic,
          align,
          rotationDeg: frontOffset.rotation || 0
        });
      }

      if (text.tagline) {
        drawStyledText(ctx, text.tagline, fx, h * 0.84 + fyShift, {
          fontSize: Math.round(28 * fScale),
          fontFamily,
          color: textColor,
          outlineColor,
          useOutline: false,
          bold: false,
          italic: true,
          align,
          rotationDeg: frontOffset.rotation || 0
        });
      }
    } else if (text.playerNumber && garmentType !== "skirt" && garmentType !== "trousers") {
      drawStyledText(ctx, String(text.playerNumber), w * 0.52 + (frontOffset.x / 100) * w, h * 0.56 + fyShift, {
        fontSize: Math.round(150 * fScale),
        fontFamily,
        color: textColor,
        outlineColor,
        useOutline,
        bold: true,
        italic,
        align: "center",
        rotationDeg: frontOffset.rotation || 0
      });
    }
  } else if (side === "back" && !isBottoms) {
    const bNameX = anchorX + (backNameOffset.x / 100) * w;
    const bNameY = h * 0.25 + (backNameOffset.y / 100) * h;
    const bNameScale = scale * (backNameOffset.scale || 1);

    if (text.playerName) {
      drawStyledText(ctx, text.playerName.toUpperCase(), bNameX, bNameY, {
        fontSize: Math.round(74 * bNameScale),
        fontFamily,
        color: textColor,
        outlineColor,
        useOutline,
        bold: true,
        italic,
        align,
        rotationDeg: backNameOffset.rotation || 0
      });
    }

    const bNumX = anchorX + (backNumOffset.x / 100) * w;
    const bNumY = h * 0.53 + (backNumOffset.y / 100) * h;
    const bNumScale = scale * (backNumOffset.scale || 1);

    if (text.playerNumber) {
      drawStyledText(ctx, String(text.playerNumber), bNumX, bNumY, {
        fontSize: Math.round(248 * bNumScale),
        fontFamily,
        color: textColor,
        outlineColor,
        useOutline,
        bold: true,
        italic,
        align,
        rotationDeg: backNumOffset.rotation || 0
      });
    }

    if (text.tagline || text.clubName) {
      drawStyledText(ctx, (text.tagline || text.clubName || "").toUpperCase(), anchorX, h * 0.83, {
        fontSize: Math.round(32 * scale),
        fontFamily,
        color: textColor,
        outlineColor,
        useOutline,
        bold: true,
        italic,
        align
      });
    }
  }

  // Render uploaded logos targeting this placement zone in exact stack order
  logos
    .filter((logo) => logo.placement === side && loadedImages[logo.id])
    .forEach((logo) => {
      const img = loadedImages[logo.id];
      const baseSize = side === "leftSleeve" || side === "rightSleeve" ? 260 : 190;
      const sized = baseSize * (Number(logo.scale) || 1);
      const ratio = img.width && img.height ? img.width / img.height : 1;
      const drawW = ratio >= 1 ? sized : sized * ratio;
      const drawH = ratio >= 1 ? sized / ratio : sized;
      const cx = w * (Number(logo.x ?? 50) / 100);
      const cy = h * (Number(logo.y ?? 30) / 100);
      const rad = ((Number(logo.rotation) || 0) * Math.PI) / 180;

      ctx.save();
      ctx.globalAlpha = typeof logo.opacity === "number" ? logo.opacity : 1;
      ctx.translate(cx, cy);
      ctx.rotate(rad);
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

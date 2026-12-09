import * as THREE from "three";
import type { FabricId } from "../../types/garment.types";

export interface FabricProfile {
  id: FabricId;
  label: string;
  description: string;
  weavePattern: "knit" | "mesh" | "twill" | "micro";
  roughness: number;
  metalness: number;
  sheen: number;
  sheenRoughness: number;
  bumpScale: number;
  normalScale: number;
}

export const FABRIC_PROFILES: Record<FabricId, FabricProfile> = {
  polyester: {
    id: "polyester",
    label: "Pro Sublimated Polyester",
    description: "Matte interlocking sports weave with crisp sublimation colour fidelity.",
    weavePattern: "knit",
    roughness: 0.72,
    metalness: 0.01,
    sheen: 0.28,
    sheenRoughness: 0.68,
    bumpScale: 0.008,
    normalScale: 0.35
  },
  dryFit: {
    id: "dryFit",
    label: "Dry-Fit Micro-Pique",
    description: "Moisture-wicking micro-channel jersey knit for Indian heat.",
    weavePattern: "knit",
    roughness: 0.68,
    metalness: 0.01,
    sheen: 0.32,
    sheenRoughness: 0.6,
    bumpScale: 0.009,
    normalScale: 0.42
  },
  mesh: {
    id: "mesh",
    label: "Breathable Pinhole Mesh",
    description: "Open-cell ventilated mesh engineered for Cricket, Basketball & Kabaddi.",
    weavePattern: "mesh",
    roughness: 0.82,
    metalness: 0.0,
    sheen: 0.18,
    sheenRoughness: 0.82,
    bumpScale: 0.016,
    normalScale: 0.68
  },
  lightweight: {
    id: "lightweight",
    label: "Featherlight Aeroweave",
    description: "Ultra-thin quick-dry court knit for Badminton, Tennis & Athletics.",
    weavePattern: "micro",
    roughness: 0.64,
    metalness: 0.02,
    sheen: 0.35,
    sheenRoughness: 0.55,
    bumpScale: 0.006,
    normalScale: 0.28
  },
  microfiber: {
    id: "microfiber",
    label: "Ultra-Fine Microfiber",
    description: "Silky high-density microfilament fabric with rapid moisture dispersion.",
    weavePattern: "micro",
    roughness: 0.52,
    metalness: 0.02,
    sheen: 0.48,
    sheenRoughness: 0.4,
    bumpScale: 0.004,
    normalScale: 0.22
  },
  cotton: {
    id: "cotton",
    label: "Combed Pique Cotton",
    description: "Soft breathable club cotton-poly pique ideal for Chess, Archery & Polos.",
    weavePattern: "knit",
    roughness: 0.86,
    metalness: 0.0,
    sheen: 0.14,
    sheenRoughness: 0.88,
    bumpScale: 0.013,
    normalScale: 0.52
  },
  knit: {
    id: "knit",
    label: "Heavyweight Pro Knit",
    description: "Structured double-knit fabric for Hockey, Handball & Tracksuits.",
    weavePattern: "twill",
    roughness: 0.75,
    metalness: 0.01,
    sheen: 0.25,
    sheenRoughness: 0.72,
    bumpScale: 0.012,
    normalScale: 0.48
  },
  stretch: {
    id: "stretch",
    label: "4-Way Stretch Elastane",
    description: "Flexible athletic weave for skirts, shorts & high-mobility kits.",
    weavePattern: "micro",
    roughness: 0.56,
    metalness: 0.03,
    sheen: 0.45,
    sheenRoughness: 0.44,
    bumpScale: 0.005,
    normalScale: 0.24
  },
  smooth: {
    id: "smooth",
    label: "Ring Satin Performance",
    description: "Low-friction athletic satin ideal for Boxing singlets & shorts.",
    weavePattern: "twill",
    roughness: 0.42,
    metalness: 0.05,
    sheen: 0.62,
    sheenRoughness: 0.32,
    bumpScale: 0.004,
    normalScale: 0.2
  },
  compression: {
    id: "compression",
    label: "High-Compression Lycra",
    description: "Form-hugging compression textile for Jammers & Sprint kits.",
    weavePattern: "micro",
    roughness: 0.46,
    metalness: 0.04,
    sheen: 0.52,
    sheenRoughness: 0.38,
    bumpScale: 0.004,
    normalScale: 0.2
  },
  waterResistant: {
    id: "waterResistant",
    label: "Hydrodynamic Chlorine-Shield",
    description: "Sleek aquatic racing fabric with minimal water drag.",
    weavePattern: "micro",
    roughness: 0.38,
    metalness: 0.06,
    sheen: 0.64,
    sheenRoughness: 0.3,
    bumpScale: 0.003,
    normalScale: 0.16
  }
};

export interface FabricTextureBundle {
  bumpMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  ribNormalMap: THREE.CanvasTexture;
}

const bundleCache = new Map<string, FabricTextureBundle>();

function createHeightField(size: number, weave: FabricProfile["weavePattern"]): Float32Array {
  const data = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let h = 0.5;
      if (weave === "mesh") {
        // Honeycomb / athletic eyelet mesh micro-pores
        const cellX = ((x % 8) - 3.5) / 3.5;
        const cellY = (((y + (Math.floor(x / 8) % 2) * 4) % 8) - 3.5) / 3.5;
        const d = Math.sqrt(cellX * cellX + cellY * cellY);
        h = d < 0.52 ? 0.22 : 0.72 + Math.sin(x * 0.7) * 0.08;
      } else if (weave === "twill") {
        // Diagonal twill micro-rib
        const diag = Math.sin(((x + y) / 6) * Math.PI * 2);
        const cross = Math.cos(((x - y) / 12) * Math.PI * 2);
        h = 0.5 + diag * 0.2 + cross * 0.06;
      } else if (weave === "knit") {
        // Interlocking jersey V-knit
        const col = Math.sin((x / 6) * Math.PI * 2);
        const vRow = Math.cos(((y + Math.abs((x % 6) - 3)) / 6) * Math.PI * 2);
        h = 0.5 + col * 0.14 + vRow * 0.14;
      } else {
        // Ultra-fine micro weave
        const wx = Math.sin((x / 4) * Math.PI * 2);
        const wy = Math.cos((y / 4) * Math.PI * 2);
        h = 0.5 + (wx * wy) * 0.12;
      }
      data[y * size + x] = Math.max(0, Math.min(1, h));
    }
  }
  return data;
}

function buildNormalCanvasFromHeights(heights: Float32Array, size: number, strength: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;
      const nz = 1.0;
      const len = Math.sqrt(dx * dx + dy * dy + nz * nz);
      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      img.data[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      img.data[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function buildGrayCanvasFromHeights(
  heights: Float32Array,
  size: number,
  minVal: number,
  maxVal: number
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const img = ctx.createImageData(size, size);

  for (let i = 0; i < size * size; i++) {
    const v = Math.round((minVal + heights[i] * (maxVal - minVal)) * 255);
    const idx = i * 4;
    img.data[idx] = v;
    img.data[idx + 1] = v;
    img.data[idx + 2] = v;
    img.data[idx + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

export function getFabricTextureBundle(fabricId: FabricId | string): FabricTextureBundle | null {
  if (typeof document === "undefined") return null;
  const profile = getFabricProps(fabricId);
  const key = profile.weavePattern;
  const existing = bundleCache.get(key);
  if (existing) return existing;

  const size = 128;
  const heights = createHeightField(size, key);
  const bumpCanvas = buildGrayCanvasFromHeights(heights, size, 0.25, 0.9);
  const roughCanvas = buildGrayCanvasFromHeights(heights, size, 0.72, 1.0);
  const normalCanvas = buildNormalCanvasFromHeights(heights, size, key === "mesh" ? 2.6 : 1.6);

  // Ribbed collar/cuff normal texture
  const ribHeights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      ribHeights[y * size + x] = 0.5 + 0.42 * Math.sin((x / 8) * Math.PI * 2);
    }
  }
  const ribNormalCanvas = buildNormalCanvasFromHeights(ribHeights, size, 2.8);

  const configureTex = (canvas: HTMLCanvasElement, repeatX: number, repeatY: number) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.needsUpdate = true;
    return tex;
  };

  const bundle: FabricTextureBundle = {
    bumpMap: configureTex(bumpCanvas, 18, 18),
    normalMap: configureTex(normalCanvas, 20, 20),
    roughnessMap: configureTex(roughCanvas, 20, 20),
    ribNormalMap: configureTex(ribNormalCanvas, 24, 10)
  };

  bundleCache.set(key, bundle);
  return bundle;
}

export function getFabricBumpTexture(fabricId: FabricId | string = "polyester"): THREE.CanvasTexture | null {
  return getFabricTextureBundle(fabricId)?.bumpMap || null;
}

export function getFabricProps(fabricId: FabricId | string): FabricProfile {
  return FABRIC_PROFILES[fabricId as FabricId] || FABRIC_PROFILES.polyester;
}

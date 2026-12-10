import * as THREE from "three";
import type { GarmentArchetype, MaterialRegionId } from "../../types/garment.types";

export const POLO_GLB_PATH = "/models/t-shirt_polo_lengan_pendek.glb";

export const POLO_GLB_ATTRIBUTION = {
  title: "T-shirt Polo Lengan Pendek",
  author: "Ikal.Ichwan",
  authorUrl: "https://sketchfab.com/Ikal.Ichwan",
  license: "CC BY 4.0",
  licenseUrl: "http://creativecommons.org/licenses/by/4.0/",
  sourceUrl:
    "https://sketchfab.com/3d-models/t-shirt-polo-lengan-pendek-74c33d16b31346f1a46a55c3ec8e8a78"
} as const;

export interface PoloMaterialMapping {
  materialName: string;
  regionId: MaterialRegionId;
  label: string;
  surfaceTexture?: "front" | "back";
  finish: "fabric" | "button";
  diagnosticColor: string;
  description: string;
}

/**
 * Verified mapping of all 11 named materials inside
 * `public/models/t-shirt_polo_lengan_pendek.glb`, derived from geometric
 * bounding-box and UV analysis of its 17 meshes (Object_0..Object_16).
 */
export const POLO_MATERIAL_MAP: Record<string, PoloMaterialMapping> = {
  Front_FRONT_2234: {
    materialName: "Front_FRONT_2234",
    regionId: "body",
    label: "Front Body",
    surfaceTexture: "front",
    finish: "fabric",
    diagnosticColor: "#2563EB",
    description: "Main front torso panel (supports patterns, team text & logos)"
  },
  Back_FRONT_2239: {
    materialName: "Back_FRONT_2239",
    regionId: "back",
    label: "Back Body",
    surfaceTexture: "back",
    finish: "fabric",
    diagnosticColor: "#16A34A",
    description: "Main back torso panel (supports player name, number & back logos)"
  },
  Collar_FRONT_2229: {
    materialName: "Collar_FRONT_2229",
    regionId: "collar",
    label: "Collar",
    finish: "fabric",
    diagnosticColor: "#F97316",
    description: "Folded polo collar around neckline"
  },
  Upper_Left_FRONT_2219: {
    materialName: "Upper_Left_FRONT_2219",
    regionId: "leftSleeve",
    label: "Left Sleeve (Upper)",
    finish: "fabric",
    diagnosticColor: "#9333EA",
    description: "Wearer's left upper short sleeve panel"
  },
  Upper_Right_FRONT_2209: {
    materialName: "Upper_Right_FRONT_2209",
    regionId: "rightSleeve",
    label: "Right Sleeve (Upper)",
    finish: "fabric",
    diagnosticColor: "#0891B2",
    description: "Wearer's right upper short sleeve panel"
  },
  Lower_Left_FRONT_2224: {
    materialName: "Lower_Left_FRONT_2224",
    regionId: "cuffs",
    label: "Left Sleeve Lower Panel",
    finish: "fabric",
    diagnosticColor: "#E11D48",
    description: "Wearer's left sleeve cuff / lower band"
  },
  Lower_Right_FRONT_2214: {
    materialName: "Lower_Right_FRONT_2214",
    regionId: "cuffs",
    label: "Right Sleeve Lower Panel",
    finish: "fabric",
    diagnosticColor: "#DB2777",
    description: "Wearer's right sleeve cuff / lower band"
  },
  Button_FRONT_2249: {
    materialName: "Button_FRONT_2249",
    regionId: "placket",
    label: "Front Placket",
    finish: "fabric",
    diagnosticColor: "#CA8A04",
    description: "Front button placket strip below the collar"
  },
  PT_FABRIC_FRONT_2281: {
    materialName: "PT_FABRIC_FRONT_2281",
    regionId: "placket",
    label: "Inner Placket Backing",
    finish: "fabric",
    diagnosticColor: "#D97706",
    description: "Inner placket backing fabric behind buttons"
  },
  Material115145: {
    materialName: "Material115145",
    regionId: "buttons",
    label: "Polo Buttons",
    finish: "button",
    diagnosticColor: "#EC4899",
    description: "Moulded polo placket buttons (satin resin finish)"
  },
  Pocket_FRONT_2244: {
    materialName: "Pocket_FRONT_2244",
    regionId: "pocket",
    label: "Chest Pocket",
    finish: "fabric",
    diagnosticColor: "#0D9488",
    description: "Left chest polo pocket panel"
  }
};

export interface GlbMaterialInspectionItem {
  materialName: string;
  regionId: MaterialRegionId;
  label: string;
  finish: "fabric" | "button";
  diagnosticColor: string;
  description: string;
  meshNames: string[];
  vertexCount: number;
  triangleCount: number;
  hasUV: boolean;
  mappedReliably: boolean;
}

export interface GlbInspectionReport {
  modelPath: string;
  totalMeshes: number;
  totalMaterials: number;
  totalVertices: number;
  totalTriangles: number;
  materials: GlbMaterialInspectionItem[];
}

export function resolvePoloMaterialRegion(materialName: string): PoloMaterialMapping & {
  mappedReliably: boolean;
} {
  if (materialName && POLO_MATERIAL_MAP[materialName]) {
    return { ...POLO_MATERIAL_MAP[materialName], mappedReliably: true };
  }

  const lower = (materialName || "").toLowerCase();
  if (lower.includes("front")) {
    return { ...POLO_MATERIAL_MAP.Front_FRONT_2234, materialName, mappedReliably: false };
  }
  if (lower.includes("back")) {
    return { ...POLO_MATERIAL_MAP.Back_FRONT_2239, materialName, mappedReliably: false };
  }
  if (lower.includes("collar")) {
    return { ...POLO_MATERIAL_MAP.Collar_FRONT_2229, materialName, mappedReliably: false };
  }
  if (lower.includes("upper_left")) {
    return { ...POLO_MATERIAL_MAP.Upper_Left_FRONT_2219, materialName, mappedReliably: false };
  }
  if (lower.includes("upper_right")) {
    return { ...POLO_MATERIAL_MAP.Upper_Right_FRONT_2209, materialName, mappedReliably: false };
  }
  if (lower.includes("lower_left") || lower.includes("lower_right") || lower.includes("cuff")) {
    return { ...POLO_MATERIAL_MAP.Lower_Left_FRONT_2224, materialName, mappedReliably: false };
  }
  if (lower.includes("pocket")) {
    return { ...POLO_MATERIAL_MAP.Pocket_FRONT_2244, materialName, mappedReliably: false };
  }
  if (lower.includes("button")) {
    return { ...POLO_MATERIAL_MAP.Button_FRONT_2249, materialName, mappedReliably: false };
  }

  return {
    materialName: materialName || "Unnamed_Material",
    regionId: "body",
    label: materialName || "Unmapped Material",
    finish: "fabric",
    diagnosticColor: "#64748B",
    description: "Unmapped GLB material — inspect in Diagnostic Mode",
    mappedReliably: false
  };
}

/**
 * Determines whether the verified 3D Polo T-shirt GLB model should render
 * for the current garment selection.
 * - Always active for `"polo"` garments.
 * - Active for short/standard `"jersey"` tops when `preferPoloGlb` is enabled
 *   so users immediately see the real 3D Polo GLB in the studio while still
 *   preserving dedicated 3D silhouettes for bottoms, singlets, swimwear, dresses & tracksuits.
 */
export function shouldUsePoloGlbModel(
  garmentType: GarmentArchetype | string,
  preferPoloGlb: boolean
): boolean {
  if (garmentType === "polo") return true;
  if (preferPoloGlb && garmentType === "jersey") return true;
  return false;
}

/**
 * Normalizes raw millimeter-scale UV arrays belonging to a single material group
 * linearly into `[0..1]` without mutating the source arrays.
 */
export function normalizeMaterialGroupUVs(
  uvArrays: ArrayLike<number>[]
): {
  normalized: Float32Array[];
  bounds: { minU: number; maxU: number; minV: number; maxV: number };
} {
  let minU = Infinity;
  let maxU = -Infinity;
  let minV = Infinity;
  let maxV = -Infinity;

  for (const arr of uvArrays) {
    for (let i = 0; i < arr.length; i += 2) {
      const u = arr[i];
      const v = arr[i + 1];
      if (u < minU) minU = u;
      if (u > maxU) maxU = u;
      if (v < minV) minV = v;
      if (v > maxV) maxV = v;
    }
  }

  if (!Number.isFinite(minU) || !Number.isFinite(minV)) {
    return {
      normalized: uvArrays.map((a) => new Float32Array(a)),
      bounds: { minU: 0, maxU: 1, minV: 0, maxV: 1 }
    };
  }

  const spanU = maxU - minU;
  const spanV = maxV - minV;

  const normalized = uvArrays.map((arr) => {
    const out = new Float32Array(arr.length);
    for (let i = 0; i < arr.length; i += 2) {
      out[i] = spanU > 1e-5 ? (arr[i] - minU) / spanU : 0.5;
      out[i + 1] = spanV > 1e-5 ? (arr[i + 1] - minV) / spanV : 0.5;
    }
    return out;
  });

  return {
    normalized,
    bounds: { minU, maxU, minV, maxV }
  };
}

/**
 * Inspects a loaded Three.js GLB scene and produces a structured report of
 * meshes, vertex/triangle counts, UV presence, and mapped material regions.
 */
export function inspectGlbScene(
  root: THREE.Object3D,
  modelPath = POLO_GLB_PATH
): GlbInspectionReport {
  const byMaterial = new Map<string, GlbMaterialInspectionItem>();
  let totalMeshes = 0;
  let totalVertices = 0;
  let totalTriangles = 0;

  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    totalMeshes += 1;

    const geom = child.geometry as THREE.BufferGeometry;
    const pos = geom?.getAttribute("position");
    const uv = geom?.getAttribute("uv");
    const vertCount = pos ? pos.count : 0;
    const triCount = geom?.index
      ? Math.floor(geom.index.count / 3)
      : Math.floor(vertCount / 3);

    totalVertices += vertCount;
    totalTriangles += triCount;

    const rawMat = Array.isArray(child.material) ? child.material[0] : child.material;
    const matName =
      (child.userData?.glbMaterialName as string) ||
      rawMat?.name ||
      `Material_${totalMeshes}`;

    const resolved = resolvePoloMaterialRegion(matName);
    const existing = byMaterial.get(matName);
    if (existing) {
      existing.meshNames.push(child.name || `Mesh_${totalMeshes}`);
      existing.vertexCount += vertCount;
      existing.triangleCount += triCount;
      existing.hasUV = existing.hasUV && Boolean(uv);
    } else {
      byMaterial.set(matName, {
        materialName: matName,
        regionId: resolved.regionId,
        label: resolved.label,
        finish: resolved.finish,
        diagnosticColor: resolved.diagnosticColor,
        description: resolved.description,
        meshNames: [child.name || `Mesh_${totalMeshes}`],
        vertexCount: vertCount,
        triangleCount: triCount,
        hasUV: Boolean(uv),
        mappedReliably: resolved.mappedReliably
      });
    }
  });

  return {
    modelPath,
    totalMeshes,
    totalMaterials: byMaterial.size,
    totalVertices,
    totalTriangles,
    materials: Array.from(byMaterial.values())
  };
}

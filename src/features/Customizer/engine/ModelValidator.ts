import { z } from "zod";
import { GARMENT_ASSET_MANIFEST } from "../assets/manifest";
import type {
  AssetRegistryReport,
  SportAssetManifest,
  SportId,
  ValidationReportEntry
} from "../types/garment.types";

const HEX_OR_COLOR_REGEX = /^#[0-9A-Fa-f]{3,8}$/;

export const GarmentArchetypeSchema = z.enum([
  "jersey",
  "singlet",
  "polo",
  "tracksuit",
  "shorts",
  "trousers",
  "skirt",
  "dress",
  "swimsuit",
  "jammers"
]);

export const LogoLayerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slotId: z.string().optional(),
  slotLabel: z.string().min(1),
  placement: z.enum([
    "front",
    "back",
    "leftSleeve",
    "rightSleeve",
    "thighRight",
    "thighLeft"
  ]),
  x: z.number().min(5).max(95),
  y: z.number().min(5).max(95),
  scale: z.number().min(0.2).max(2.2),
  rotation: z.number().min(-180).max(180),
  opacity: z.number().min(0.1).max(1).optional(),
  locked: z.boolean().optional(),
  mimeType: z.string().optional(),
  dataUrl: z.string().min(10)
});

export const TextPlacementOffsetSchema = z.object({
  x: z.number().min(-35).max(35),
  y: z.number().min(-35).max(35),
  rotation: z.number().min(-45).max(45),
  scale: z.number().min(0.5).max(1.8)
});

export const TextConfigSchema = z.object({
  teamName: z.string().max(28),
  playerName: z.string().max(22),
  playerNumber: z.string().max(3),
  clubName: z.string().max(30),
  sponsorText: z.string().max(28),
  tagline: z.string().max(32),
  font: z.string().min(1),
  sizeScale: z.number().min(0.6).max(1.5),
  colour: z.string().regex(HEX_OR_COLOR_REGEX),
  outlineColour: z.string().regex(HEX_OR_COLOR_REGEX),
  outline: z.boolean(),
  bold: z.boolean(),
  italic: z.boolean(),
  align: z.enum(["left", "center", "right"]),
  showFrontNumber: z.boolean(),
  frontPlacement: TextPlacementOffsetSchema,
  backNamePlacement: TextPlacementOffsetSchema,
  backNumberPlacement: TextPlacementOffsetSchema
});

export const PanelColoursSchema = z.object({
  body: z.string().regex(HEX_OR_COLOR_REGEX),
  back: z.string().regex(HEX_OR_COLOR_REGEX),
  leftSleeve: z.string().regex(HEX_OR_COLOR_REGEX),
  rightSleeve: z.string().regex(HEX_OR_COLOR_REGEX),
  collar: z.string().regex(HEX_OR_COLOR_REGEX),
  cuffs: z.string().regex(HEX_OR_COLOR_REGEX),
  placket: z.string().regex(HEX_OR_COLOR_REGEX).optional(),
  buttons: z.string().regex(HEX_OR_COLOR_REGEX).optional(),
  pocket: z.string().regex(HEX_OR_COLOR_REGEX).optional(),
  sidePanels: z.string().regex(HEX_OR_COLOR_REGEX),
  shoulders: z.string().regex(HEX_OR_COLOR_REGEX),
  waistband: z.string().regex(HEX_OR_COLOR_REGEX),
  secondary: z.string().regex(HEX_OR_COLOR_REGEX),
  trim: z.string().regex(HEX_OR_COLOR_REGEX)
});

export const BLENDER_EXPORT_REQUIREMENTS = {
  format: "glTF 2.0 Binary (.glb)",
  coordinateSystem: "Right-handed Y-up, 1 unit = 1 meter, origin centered at torso pelvis",
  scaleRule: "Normalize garment height ~1.55m (Men), ~1.45m (Women), ~1.22m (Kids)",
  uvRule: "Non-overlapping [0..1] UV0 islands for Front, Back, LeftSleeve, RightSleeve",
  requiredMeshNames: [
    "Torso_Front",
    "Torso_Back",
    "Sleeve_Left",
    "Sleeve_Right",
    "Collar_Main",
    "Side_Panels",
    "Waist_Hem",
    "Waistband"
  ],
  maxTriangles: 45000,
  compressionNote: "Draco / Meshopt optional; keep smooth split normals cleanly baked"
};

export const SportAssetEntrySchema = z.object({
  sportId: z.string().min(1),
  sportName: z.string().min(1),
  requiredGarments: z.array(z.string().min(1)).min(3),
  garments: z
    .array(
      z.object({
        garmentId: z.string().min(1),
        garmentLabel: z.string().min(1),
        archetype: GarmentArchetypeSchema,
        availableCategories: z.array(z.enum(["men", "women", "kids"])).min(1),
        expectedGlbPath: z.string().startsWith("/models/"),
        categoryGlbPaths: z.object({
          men: z.string().startsWith("/models/"),
          women: z.string().startsWith("/models/"),
          kids: z.string().startsWith("/models/")
        }),
        status: z.enum(["glb-verified", "parametric-prototype", "missing"]),
        meshNodes: z.array(z.string().min(1)).min(3),
        materialRegions: z.array(z.string().min(1)).min(3),
        uvPlacements: z.array(z.string().min(1)).min(2)
      })
    )
    .min(3)
});

/**
 * Strips potentially unsafe script vectors, event handlers, foreignObject tags,
 * and executable URLs from user-uploaded SVG strings before converting to Data URLs.
 */
export function sanitizeSvgMarkup(rawSvg: string): {
  valid: boolean;
  sanitized?: string;
  dataUrl?: string;
  error?: string;
} {
  if (!rawSvg || typeof rawSvg !== "string") {
    return { valid: false, error: "SVG file appears empty." };
  }

  const trimmed = rawSvg.trim();
  if (!/<svg[\s>]/i.test(trimmed)) {
    return { valid: false, error: "File does not contain a valid <svg> root element." };
  }

  let cleaned = trimmed
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<script[^>]*\/>/gi, "")
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?>[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[\s\S]*?>[\s\S]*?<\/embed>/gi, "")
    // Strip inline event handlers (onload, onclick, onerror, etc.)
    .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    // Strip javascript: or data:text/html URIs in href/xlink:href/src
    .replace(/\s+(?:xlink:)?(?:href|src)\s*=\s*["']\s*(?:javascript:|data:text\/html)[^"']*["']/gi, "");

  if (!/<svg[\s>]/i.test(cleaned)) {
    return { valid: false, error: "SVG was rejected by security sanitization." };
  }

  const encoded = encodeURIComponent(cleaned);
  return {
    valid: true,
    sanitized: cleaned,
    dataUrl: `data:image/svg+xml;charset=utf-8,${encoded}`
  };
}

export function validateUploadedArtwork(
  file: { name?: string; type?: string; size?: number } | null | undefined,
  svgText?: string
): { valid: boolean; error?: string; sanitizedSvgDataUrl?: string } {
  if (!file) {
    return { valid: false, error: "No artwork file selected." };
  }

  const allowedTypes = [
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
    "image/svg+xml"
  ];
  const fileName = String(file.name || "").toLowerCase();
  const isSvgByExt = fileName.endsWith(".svg");
  const isAllowedMime = allowedTypes.includes(String(file.type || "").toLowerCase()) || isSvgByExt;

  if (!isAllowedMime) {
    return {
      valid: false,
      error: "Only PNG, JPG, WebP, or SVG artwork files are supported."
    };
  }

  const maxBytes = 2 * 1024 * 1024;
  if (typeof file.size === "number" && file.size > maxBytes) {
    return {
      valid: false,
      error: "Artwork file must be smaller than 2 MB."
    };
  }

  if ((file.type === "image/svg+xml" || isSvgByExt) && svgText !== undefined) {
    const svgCheck = sanitizeSvgMarkup(svgText);
    if (!svgCheck.valid) {
      return { valid: false, error: svgCheck.error };
    }
    return { valid: true, sanitizedSvgDataUrl: svgCheck.dataUrl };
  }

  return { valid: true };
}

export function validateSportManifest(
  manifest: SportAssetManifest,
  catalogProducts?: Array<{ id: string; garmentType: string }>
): ValidationReportEntry {
  const issues: string[] = [];
  const parsed = SportAssetEntrySchema.safeParse(manifest);

  if (!parsed.success) {
    issues.push(
      ...parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    );
  }

  // Sport-specific anatomical shape checks
  if (manifest.sportId === "swimming") {
    const hasSwimsuit = manifest.garments.some((g) => g.archetype === "swimsuit");
    const hasJammers = manifest.garments.some((g) => g.archetype === "jammers");
    if (!hasSwimsuit || !hasJammers) {
      issues.push("Swimming must provide dedicated swimsuit and jammers archetypes.");
    }
  }

  if (manifest.sportId === "tennis" || manifest.sportId === "badminton") {
    const hasSkirt = manifest.garments.some((g) => g.archetype === "skirt");
    const hasShorts = manifest.garments.some((g) => g.archetype === "shorts");
    if (!hasSkirt || !hasShorts) {
      issues.push(`${manifest.sportName} must include dedicated skirt and shorts archetypes.`);
    }
  }
  if (manifest.sportId === "tennis") {
    const hasDress = manifest.garments.some((g) => g.archetype === "dress");
    if (!hasDress) {
      issues.push("Tennis must include dedicated dress silhouette archetype.");
    }
  }

  if (catalogProducts && catalogProducts.length > 0) {
    for (const g of manifest.garments) {
      const match = catalogProducts.find((p) => p.id === g.garmentId);
      if (!match) {
        issues.push(`Manifest garment '${g.garmentId}' missing from sport catalog products.`);
      } else if (match.garmentType !== g.archetype) {
        issues.push(
          `Garment '${g.garmentId}' archetype mismatch: manifest=${g.archetype}, catalog=${match.garmentType}`
        );
      }
    }
  }

  const verifiedGlbCount = manifest.garments.filter((g) => g.status === "glb-verified").length;
  const parametricCount = manifest.garments.filter(
    (g) => g.status === "parametric-prototype"
  ).length;

  return {
    sportId: manifest.sportId,
    sportName: manifest.sportName,
    garmentCount: manifest.garments.length,
    hasDedicatedSilhouettes:
      new Set(manifest.garments.map((g) => g.archetype)).size >= 2 ||
      manifest.garments.length >= 3,
    glbStatus: verifiedGlbCount === manifest.garments.length ? "glb-verified" : "parametric-prototype",
    verifiedGlbCount,
    parametricCount,
    issues,
    passed: issues.length === 0
  };
}

export function generateSportAssetValidationReport(
  sportRegistry?: Array<{ slug: SportId | string; products: Array<{ id: string; garmentType: string }> }>
): AssetRegistryReport {
  const entries: ValidationReportEntry[] = Object.values(GARMENT_ASSET_MANIFEST).map(
    (manifest) => {
      const sportEntry = sportRegistry?.find((s) => s.slug === manifest.sportId);
      return validateSportManifest(manifest, sportEntry?.products);
    }
  );

  return {
    generatedAt: new Date().toISOString(),
    totalSports: entries.length,
    passedSports: entries.filter((e) => e.passed).length,
    totalGarments: entries.reduce((sum, e) => sum + e.garmentCount, 0),
    verifiedGlbAssets: entries.reduce((sum, e) => sum + e.verifiedGlbCount, 0),
    parametricPrototypes: entries.reduce((sum, e) => sum + e.parametricCount, 0),
    entries
  };
}

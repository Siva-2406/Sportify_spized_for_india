export type SportId =
  | "cricket"
  | "kabaddi"
  | "kho-kho"
  | "badminton"
  | "football"
  | "archery"
  | "boxing"
  | "athletics"
  | "hockey"
  | "volleyball"
  | "chess"
  | "swimming"
  | "basketball"
  | "handball"
  | "tennis";

export type GarmentArchetype =
  | "jersey"
  | "singlet"
  | "polo"
  | "tracksuit"
  | "shorts"
  | "trousers"
  | "skirt"
  | "dress"
  | "swimsuit"
  | "jammers";

export type MaterialRegionId =
  | "body"
  | "back"
  | "leftSleeve"
  | "rightSleeve"
  | "collar"
  | "cuffs"
  | "placket"
  | "buttons"
  | "pocket"
  | "sidePanels"
  | "shoulders"
  | "waistband"
  | "secondary"
  | "trim";

export type SleeveStyle = "half" | "full" | "sleeveless";
export type CollarStyle = "round" | "vneck" | "polo" | "zip";

export type FabricId =
  | "polyester"
  | "dryFit"
  | "mesh"
  | "lightweight"
  | "microfiber"
  | "cotton"
  | "knit"
  | "stretch"
  | "smooth"
  | "compression"
  | "waterResistant";

export type LogoPlacementSlot =
  | "front"
  | "back"
  | "leftSleeve"
  | "rightSleeve"
  | "thighRight"
  | "thighLeft";

export type PatternId =
  | "solid"
  | "stripes"
  | "horizontal"
  | "pinstripes"
  | "diagonal"
  | "chevron"
  | "gradient"
  | "radialGradient"
  | "twoToneSplit"
  | "colorBlocks"
  | "checks"
  | "argyle"
  | "triangles"
  | "hexagons"
  | "geometric"
  | "abstract"
  | "dotted"
  | "camo"
  | "wave"
  | "zigzag"
  | "digitalPixel"
  | "brushSplatter"
  | "grid"
  | "honeycomb"
  | "speedlines"
  | "chessboard"
  | "target"
  | "lightning"
  | "tricolour";

export interface LogoLayer {
  id: string;
  name: string;
  slotId?: string;
  slotLabel: string;
  placement: LogoPlacementSlot;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  opacity?: number;
  locked?: boolean;
  mimeType?: string;
  dataUrl: string;
}

export interface TextPlacementOffset {
  x: number;
  y: number;
  rotation: number;
  scale: number;
}

export interface TextConfig {
  teamName: string;
  playerName: string;
  playerNumber: string;
  clubName: string;
  sponsorText: string;
  tagline: string;
  font: string;
  sizeScale: number;
  colour: string;
  outlineColour: string;
  outline: boolean;
  bold: boolean;
  italic: boolean;
  align: "left" | "center" | "right";
  showFrontNumber: boolean;
  frontPlacement: TextPlacementOffset;
  backNamePlacement: TextPlacementOffset;
  backNumberPlacement: TextPlacementOffset;
}

export type CustomerCategoryId = "men" | "women" | "kids";

export type GlbAssetStatus = "glb-verified" | "parametric-prototype" | "missing";

export interface GarmentAssetDescriptor {
  garmentId: string;
  garmentLabel: string;
  archetype: GarmentArchetype;
  availableCategories: CustomerCategoryId[];
  expectedGlbPath: string;
  categoryGlbPaths: Record<CustomerCategoryId, string>;
  status: GlbAssetStatus;
  meshNodes: string[];
  materialRegions: MaterialRegionId[];
  uvPlacements: LogoPlacementSlot[];
}

export interface SportAssetManifest {
  sportId: SportId;
  sportName: string;
  requiredGarments: string[];
  garments: GarmentAssetDescriptor[];
}

export interface ValidationReportEntry {
  sportId: SportId;
  sportName: string;
  garmentCount: number;
  hasDedicatedSilhouettes: boolean;
  glbStatus: GlbAssetStatus;
  verifiedGlbCount: number;
  parametricCount: number;
  issues: string[];
  passed: boolean;
}

export interface AssetRegistryReport {
  generatedAt: string;
  totalSports: number;
  passedSports: number;
  totalGarments: number;
  verifiedGlbAssets: number;
  parametricPrototypes: number;
  entries: ValidationReportEntry[];
}

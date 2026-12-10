import type {
  CollarStyle,
  CustomerCategoryId,
  FabricId,
  GarmentArchetype,
  LogoLayer,
  MaterialRegionId,
  PatternId,
  SleeveStyle,
  SportId,
  TextConfig
} from "./garment.types";

export type PanelColourMap = Record<MaterialRegionId, string>;

export interface TeamRosterEntry {
  id: string;
  name: string;
  number: string;
  size: string;
  isCaptain?: boolean;
}

export interface CustomizationDesign {
  title: string;
  sportSlug: SportId | string;
  sportName: string;
  productId: string;
  backendProductId: number;
  productName: string;
  basePrice: number;
  garmentType: GarmentArchetype;
  customerCategory: CustomerCategoryId;
  fit: string;
  sleeveStyle: SleeveStyle;
  collarStyle: CollarStyle;
  fabric: FabricId;
  size: string;
  quantity: number;
  colours: PanelColourMap;
  patternId: PatternId;
  text: TextConfig;
  logos: LogoLayer[];
  captainBar: boolean;
  reversibleSide: "primary" | "secondary";
  teamRoster: TeamRosterEntry[];
}

export interface DesignPricingBreakdown {
  basePrice: number;
  nameCharge: number;
  numberCharge: number;
  logoCharge: number;
  unitPrice: number;
  effectiveQuantity: number;
  estimatedTotal: number;
}

export interface DesignExportSpec {
  schemaVersion: "2.1.0";
  exportedAt: string;
  sportSlug: string;
  sportName: string;
  productId: string;
  garmentType: GarmentArchetype;
  customerCategory: CustomerCategoryId;
  sleeveStyle: SleeveStyle;
  collarStyle: CollarStyle;
  fabric: FabricId;
  patternId: PatternId;
  colours: PanelColourMap;
  text: TextConfig;
  logos: Array<Omit<LogoLayer, "dataUrl"> & { hasEmbeddedArtwork: boolean }>;
  teamRoster: TeamRosterEntry[];
  pricing: DesignPricingBreakdown;
}

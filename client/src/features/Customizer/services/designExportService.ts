import {
  buildDesignExportSpec,
  calculateDesignPricing
} from "../store/customizerStore";
import type { CustomizationDesign } from "../types/customization.types";

export function downloadDataUrl(dataUrl: string, filename = "sportify-india-design.png"): boolean {
  if (!dataUrl || typeof document === "undefined") return false;
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

export function downloadDesignSpecJson(design: CustomizationDesign): boolean {
  if (typeof document === "undefined") return false;
  const spec = buildDesignExportSpec(design);
  const json = JSON.stringify(spec, null, 2);
  const blob = new Blob([json], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${design.sportSlug}-${design.garmentType}-spec.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}

export function buildCartPayloadFromDesign(
  design: CustomizationDesign,
  previewDataUrl: string | null,
  backPreviewDataUrl: string | null = null
) {
  const playerName = (design.text?.playerName || "").trim();
  const playerNumber = String(design.text?.playerNumber || "").trim();
  const pricing = calculateDesignPricing(design);

  return {
    id: design.backendProductId,
    catalogProductId: design.productId,
    productName: `${design.productName} (${design.sportName})`,
    sport: design.sportName,
    sportSlug: design.sportSlug,
    garmentType: design.garmentType,
    customerCategory: design.customerCategory || "men",
    fit: design.fit || "Athletic Fit",
    sleeveStyle: design.sleeveStyle,
    collarStyle: design.collarStyle,
    fabric: design.fabric,
    colour: design.colours?.body || "#06038D",
    secondary: design.colours?.secondary || "#FF671F",
    accent: design.colours?.trim || design.colours?.sidePanels || "#046A38",
    pattern: design.patternId || "solid",
    size: design.size || "M",
    name: playerName,
    number: playerNumber,
    teamName: design.text?.teamName || "",
    clubName: design.text?.clubName || "",
    logoCount: (design.logos || []).length,
    teamRoster: design.teamRoster || [],
    previewDataUrl: previewDataUrl || null,
    backPreviewDataUrl: backPreviewDataUrl || null,
    designSnapshot: design,
    quantity: pricing.effectiveQuantity,
    unitPrice: pricing.unitPrice,
    totalPrice: pricing.estimatedTotal
  };
}

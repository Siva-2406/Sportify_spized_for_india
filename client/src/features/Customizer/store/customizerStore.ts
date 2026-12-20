import { create } from "zustand";
import type {
  CustomizationDesign,
  DesignExportSpec,
  DesignPricingBreakdown,
  PanelColourMap,
  TeamRosterEntry
} from "../types/customization.types";
import type {
  CustomerCategoryId,
  LogoLayer,
  MaterialRegionId,
  TextConfig
} from "../types/garment.types";
import {
  CUSTOMER_CATEGORIES,
  getFitsForProductAndCategory,
  getSizesForProductAndCategory,
  mapCompatibleSize,
  normalizeCustomerCategory
} from "../../../constants/customerCategories.js";

const MAX_HISTORY = 40;

export const DEFAULT_TEXT_PLACEMENT = {
  frontPlacement: { x: 0, y: 0, rotation: 0, scale: 1 },
  backNamePlacement: { x: 0, y: 0, rotation: 0, scale: 1 },
  backNumberPlacement: { x: 0, y: 0, rotation: 0, scale: 1 }
};

export function normalizeDesignColours(colours: Partial<PanelColourMap> = {}, fallbackBody = "#06038D"): PanelColourMap {
  const body = colours.body || fallbackBody;
  const sleeveDefault = (colours as Record<string, string>).sleeves || body;
  const trimDefault = colours.trim || "#FFFFFF";
  const secondary = colours.secondary || "#FF671F";
  return {
    body,
    back: colours.back || body,
    leftSleeve: colours.leftSleeve || sleeveDefault,
    rightSleeve: colours.rightSleeve || sleeveDefault,
    collar: colours.collar || secondary,
    cuffs: colours.cuffs || trimDefault,
    placket: colours.placket || colours.collar || secondary,
    buttons: colours.buttons || trimDefault,
    pocket: colours.pocket || body,
    sidePanels: colours.sidePanels || secondary,
    shoulders: colours.shoulders || secondary,
    waistband: colours.waistband || secondary,
    secondary,
    trim: trimDefault
  };
}

export function normalizeTextConfig(text: Partial<TextConfig> = {}): TextConfig {
  return {
    teamName: text.teamName ?? "",
    playerName: text.playerName ?? "",
    playerNumber: text.playerNumber ?? "",
    clubName: text.clubName ?? "",
    sponsorText: text.sponsorText ?? "",
    tagline: text.tagline ?? "",
    font: text.font || "Barlow Condensed, sans-serif",
    sizeScale: Number(text.sizeScale) || 1,
    colour: text.colour || "#FFFFFF",
    outlineColour: text.outlineColour || "#0F172A",
    outline: text.outline !== false,
    bold: text.bold !== false,
    italic: Boolean(text.italic),
    align: text.align || "center",
    showFrontNumber: text.showFrontNumber !== false,
    frontPlacement: {
      ...DEFAULT_TEXT_PLACEMENT.frontPlacement,
      ...(text.frontPlacement || {})
    },
    backNamePlacement: {
      ...DEFAULT_TEXT_PLACEMENT.backNamePlacement,
      ...(text.backNamePlacement || {})
    },
    backNumberPlacement: {
      ...DEFAULT_TEXT_PLACEMENT.backNumberPlacement,
      ...(text.backNumberPlacement || {})
    }
  };
}

export function applyPanelColour(
  colours: PanelColourMap,
  zone: MaterialRegionId | "sleeves",
  hex: string
): PanelColourMap {
  if (zone === "sleeves") {
    return {
      ...colours,
      leftSleeve: hex,
      rightSleeve: hex
    };
  }
  return {
    ...colours,
    [zone]: hex
  };
}

export function reorderLogoLayer(
  logos: LogoLayer[],
  logoId: string,
  direction: "up" | "down"
): LogoLayer[] {
  const idx = logos.findIndex((l) => l.id === logoId);
  if (idx === -1) return logos;
  const target = direction === "up" ? idx + 1 : idx - 1;
  if (target < 0 || target >= logos.length) return logos;
  const copy = [...logos];
  const [moved] = copy.splice(idx, 1);
  copy.splice(target, 0, moved);
  return copy;
}

export function findDuplicateRosterNumber(
  roster: TeamRosterEntry[],
  jerseyNumber: string,
  excludeId?: string
): TeamRosterEntry | null {
  const clean = String(jerseyNumber || "").trim();
  if (!clean) return null;
  return (
    roster.find(
      (entry) =>
        entry.id !== excludeId && String(entry.number || "").trim() === clean
    ) || null
  );
}

export function calculateDesignPricing(
  design: CustomizationDesign
): DesignPricingBreakdown {
  const basePrice = Number(design.basePrice) || 0;

  const supportsNumberPrint =
    design.garmentType !== "skirt" &&
    String(design.sportSlug) !== "chess";

  const roster = Array.isArray(design.teamRoster)
    ? design.teamRoster
    : [];

  const effectiveQuantity = roster.length > 0
    ? roster.length
    : Math.max(1, Math.min(100,
        Math.trunc(Number(design.quantity) || 1)
      ));

  const nameCharge = roster.length > 0
    ? roster.reduce(
        (sum, player) =>
          sum + (String(player.name || "").trim() ? 100 : 0),
        0
      ) / effectiveQuantity
    : (design.text?.playerName || "").trim() ? 100 : 0;

  const numberCharge = !supportsNumberPrint
    ? 0
    : roster.length > 0
      ? roster.reduce(
          (sum, player) =>
            sum + (String(player.number || "").trim() ? 50 : 0),
          0
        ) / effectiveQuantity
      : String(design.text?.playerNumber || "").trim() ? 50 : 0;

  const logoCharge = 0;

  const unitPrice =
    basePrice + nameCharge + numberCharge + logoCharge;

  return {
    basePrice,
    nameCharge,
    numberCharge,
    logoCharge,
    unitPrice,
    effectiveQuantity,
    estimatedTotal: Math.round(
      unitPrice * effectiveQuantity * 100
    ) / 100
  };
}
export function buildDesignExportSpec(design: CustomizationDesign): DesignExportSpec {
  return {
    schemaVersion: "2.1.0",
    exportedAt: new Date().toISOString(),
    sportSlug: String(design.sportSlug),
    sportName: design.sportName,
    productId: design.productId,
    garmentType: design.garmentType,
    customerCategory: design.customerCategory || "men",
    sleeveStyle: design.sleeveStyle,
    collarStyle: design.collarStyle,
    fabric: design.fabric,
    patternId: design.patternId,
    colours: design.colours,
    text: design.text,
    logos: (design.logos || []).map(({ dataUrl, ...meta }) => ({
      ...meta,
      hasEmbeddedArtwork: Boolean(dataUrl)
    })),
    teamRoster: design.teamRoster || [],
    pricing: calculateDesignPricing(design)
  };
}

export function switchDesignCategory(
  curr: CustomizationDesign,
  targetCategory: CustomerCategoryId | string,
  product?: any
): { design: CustomizationDesign; sizeAdjusted: boolean; previousSize: string; nextSize: string } {
  const nextCategory = normalizeCustomerCategory(targetCategory) as CustomerCategoryId;
  const availableSizes = getSizesForProductAndCategory(product || curr, nextCategory);
  const previousSize = curr.size || "M";
  const nextSize = mapCompatibleSize(previousSize, availableSizes, nextCategory);
  const availableFits = getFitsForProductAndCategory(product || curr, nextCategory);
  const categoryPrimaryFits = CUSTOMER_CATEGORIES[nextCategory].fits;
  const nextFit = categoryPrimaryFits.includes(curr.fit)
    ? curr.fit
    : categoryPrimaryFits[0] || availableFits[0] || curr.fit;

  const updatedRoster = (curr.teamRoster || []).map((entry) => ({
    ...entry,
    size: availableSizes.includes(entry.size)
      ? entry.size
      : mapCompatibleSize(entry.size, availableSizes, nextCategory)
  }));

  return {
    design: {
      ...curr,
      customerCategory: nextCategory,
      size: nextSize,
      fit: nextFit,
      teamRoster: updatedRoster
    },
    sizeAdjusted: nextSize !== previousSize,
    previousSize,
    nextSize
  };
}

export function createInitialDesign(
  sportConfig: any,
  product?: any,
  template?: any,
  initialCategory?: string,
  initialSize?: string
): CustomizationDesign {
  const baseGarment = product || sportConfig.products[0];
  const tpl = template || sportConfig.templates[0];
  const defaults = sportConfig.modelConfig.defaultColours || {};
  const defaultCatFromGarment =
    baseGarment.garmentType === "skirt" ||
    baseGarment.garmentType === "dress" ||
    baseGarment.garmentType === "swimsuit"
      ? "women"
      : "men";
  const customerCategory = normalizeCustomerCategory(
    initialCategory || defaultCatFromGarment
  ) as CustomerCategoryId;
  const categorySizes = getSizesForProductAndCategory(baseGarment, customerCategory);
  const preferredSize =
    initialSize && categorySizes.includes(initialSize)
      ? initialSize
      : mapCompatibleSize(
          baseGarment.sizes?.includes("M") ? "M" : baseGarment.sizes?.[0] || "M",
          categorySizes,
          customerCategory
        );
  const categoryFits = getFitsForProductAndCategory(baseGarment, customerCategory);

  const mergedColours = normalizeDesignColours(
    {
      ...defaults,
      ...(tpl?.colours || {}),
      body: tpl?.colours?.body || baseGarment.colour || defaults.body,
      back: tpl?.colours?.back || tpl?.colours?.body || baseGarment.colour || defaults.body,
      leftSleeve:
        tpl?.colours?.leftSleeve ||
        tpl?.colours?.sleeves ||
        tpl?.colours?.body ||
        defaults.sleeves ||
        defaults.body,
      rightSleeve:
        tpl?.colours?.rightSleeve ||
        tpl?.colours?.sleeves ||
        tpl?.colours?.body ||
        defaults.sleeves ||
        defaults.body,
      cuffs: tpl?.colours?.cuffs || tpl?.colours?.trim || defaults.trim || "#FFFFFF"
    },
    baseGarment.colour || "#06038D"
  );

  return {
    title: `${sportConfig.name} — ${tpl?.name || baseGarment.name}`,
    sportSlug: sportConfig.slug,
    sportName: sportConfig.name,
    productId: baseGarment.id,
    backendProductId: baseGarment.backendProductId,
    productName: baseGarment.name,
    basePrice: baseGarment.price,
    garmentType: baseGarment.garmentType || sportConfig.modelConfig.defaultGarmentType,
    customerCategory,
    fit: categoryFits[0] || baseGarment.fits?.[0] || "Athletic Fit",
    sleeveStyle: baseGarment.sleeveOptions?.[0] || sportConfig.modelConfig.defaultSleeveStyle || "half",
    collarStyle: baseGarment.collarOptions?.[0] || sportConfig.modelConfig.defaultCollarStyle || "round",
    fabric: baseGarment.defaultFabric || sportConfig.modelConfig.defaultFabric || "polyester",
    size: preferredSize,
    quantity: 1,
    colours: mergedColours,
    patternId: tpl?.patternId || baseGarment.pattern || "diagonal",
    text: normalizeTextConfig({
      teamName: tpl?.sampleTeam || `${sportConfig.name.toUpperCase()} XI`,
      playerName: "",
      playerNumber: "10",
      colour: tpl?.textColour || "#FFFFFF"
    }),
    logos: [],
    captainBar: false,
    reversibleSide: "primary",
    teamRoster: []
  };
}

interface CustomizerStoreState {
  design: CustomizationDesign | null;
  history: CustomizationDesign[];
  historyIndex: number;
  recentColours: string[];
  activeTab: string;
  activeZone: MaterialRegionId;
  cameraView: string;
  viewTrigger: number;
  viewMode: "3d" | "2d";
  lightingPreset: "studio" | "stadium" | "daylight";
  autoRotate: boolean;
  validationDrawerOpen: boolean;
  preferPoloGlb: boolean;
  glbDiagnosticMode: boolean;
  inspectedMaterialName: string | null;

  initDesign: (initial: CustomizationDesign) => void;
  updateDesign: (
    updater:
      | Partial<CustomizationDesign>
      | ((curr: CustomizationDesign) => CustomizationDesign)
  ) => void;
  setCustomerCategory: (
    category: CustomerCategoryId | string,
    product?: any
  ) => { sizeAdjusted: boolean; previousSize: string; nextSize: string } | null;
  setColourZone: (zone: MaterialRegionId | "sleeves", hex: string) => void;
  updateText: (patch: Partial<TextConfig>) => void;
  addLogo: (logo: LogoLayer) => void;
  updateLogo: (id: string, patch: Partial<LogoLayer>) => void;
  removeLogo: (id: string) => void;
  duplicateLogo: (id: string) => void;
  moveLogoLayer: (id: string, direction: "up" | "down") => void;
  addRosterPlayer: (entry: TeamRosterEntry) => void;
  updateRosterPlayer: (id: string, patch: Partial<TeamRosterEntry>) => void;
  duplicateRosterPlayer: (id: string) => void;
  toggleCaptainRosterPlayer: (id: string) => void;
  removeRosterPlayer: (id: string) => void;
  undo: () => void;
  redo: () => void;
  resetDesign: (fresh: CustomizationDesign) => void;
  setActiveTab: (tab: string) => void;
  setActiveZone: (zone: MaterialRegionId) => void;
  focusView: (view: string) => void;
  setViewMode: (mode: "3d" | "2d") => void;
  setLightingPreset: (preset: "studio" | "stadium" | "daylight") => void;
  toggleAutoRotate: () => void;
  setValidationDrawerOpen: (open: boolean) => void;
  setPreferPoloGlb: (prefer: boolean) => void;
  setGlbDiagnosticMode: (enabled: boolean) => void;
  setInspectedMaterialName: (name: string | null) => void;
}

export const useCustomizerStore = create<CustomizerStoreState>((set, get) => ({
  design: null,
  history: [],
  historyIndex: 0,
  recentColours: ["#FF671F", "#FFFFFF", "#046A38", "#06038D", "#0D1B2A"],
  activeTab: "garment",
  activeZone: "body",
  cameraView: "front",
  viewTrigger: 0,
  viewMode: "3d",
  lightingPreset: "studio",
  autoRotate: false,
  validationDrawerOpen: false,
  preferPoloGlb: true,
  glbDiagnosticMode: false,
  inspectedMaterialName: null,

  initDesign: (initial) => {
    const normalized: CustomizationDesign = {
      ...initial,
      colours: normalizeDesignColours(initial.colours),
      text: normalizeTextConfig(initial.text)
    };
    set({
      design: normalized,
      history: [normalized],
      historyIndex: 0,
      activeZone: "body"
    });
  },

  updateDesign: (updater) => {
    const { design, history, historyIndex } = get();
    if (!design) return;
    const nextRaw =
      typeof updater === "function" ? updater(design) : { ...design, ...updater };
    const next: CustomizationDesign = {
      ...nextRaw,
      colours: normalizeDesignColours(nextRaw.colours),
      text: normalizeTextConfig(nextRaw.text)
    };
    const sliced = history.slice(0, historyIndex + 1);
    const merged = [...sliced, next].slice(-MAX_HISTORY);
    set({
      design: next,
      history: merged,
      historyIndex: merged.length - 1
    });
  },

  setCustomerCategory: (category, product) => {
    const { design, updateDesign } = get();
    if (!design) return null;
    const result = switchDesignCategory(design, category, product);
    updateDesign(() => result.design);
    return {
      sizeAdjusted: result.sizeAdjusted,
      previousSize: result.previousSize,
      nextSize: result.nextSize
    };
  },

  setColourZone: (zone, hex) => {
    const { updateDesign, recentColours } = get();
    updateDesign((curr) => ({
      ...curr,
      colours: applyPanelColour(curr.colours, zone, hex)
    }));
    set({
      recentColours: [
        hex,
        ...recentColours.filter((c) => c.toLowerCase() !== hex.toLowerCase())
      ].slice(0, 8)
    });
  },

  updateText: (patch) => {
    get().updateDesign((curr) => ({
      ...curr,
      text: { ...curr.text, ...patch }
    }));
  },

  addLogo: (logo) => {
    get().updateDesign((curr) => ({
      ...curr,
      logos: [...(curr.logos || []), logo]
    }));
  },

  updateLogo: (id, patch) => {
    get().updateDesign((curr) => ({
      ...curr,
      logos: (curr.logos || []).map((l) => (l.id === id ? { ...l, ...patch } : l))
    }));
  },

  removeLogo: (id) => {
    get().updateDesign((curr) => ({
      ...curr,
      logos: (curr.logos || []).filter((l) => l.id !== id)
    }));
  },

  duplicateLogo: (id) => {
    get().updateDesign((curr) => {
      const src = (curr.logos || []).find((l) => l.id === id);
      if (!src) return curr;
      const copy: LogoLayer = {
        ...src,
        id:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `logo-${Date.now()}`,
        x: Math.min(88, src.x + 6),
        y: Math.min(88, src.y + 6),
        locked: false,
        slotLabel: `${src.slotLabel} (Copy)`
      };
      return {
        ...curr,
        logos: [...(curr.logos || []), copy]
      };
    });
  },

  moveLogoLayer: (id, direction) => {
    get().updateDesign((curr) => ({
      ...curr,
      logos: reorderLogoLayer(curr.logos || [], id, direction)
    }));
  },

  addRosterPlayer: (entry) => {
    get().updateDesign((curr) => ({
      ...curr,
      teamRoster: [...(curr.teamRoster || []), entry]
    }));
  },

  updateRosterPlayer: (id, patch) => {
    get().updateDesign((curr) => ({
      ...curr,
      teamRoster: (curr.teamRoster || []).map((r) =>
        r.id === id ? { ...r, ...patch } : r
      )
    }));
  },

  duplicateRosterPlayer: (id) => {
    get().updateDesign((curr) => {
      const list = curr.teamRoster || [];
      const src = list.find((r) => r.id === id);
      if (!src) return curr;
      const usedNums = new Set(
        list.map((r) => String(r.number || "").trim()).filter(Boolean)
      );
      let nextNum = "";
      const parsed = parseInt(String(src.number || ""), 10);
      if (!Number.isNaN(parsed)) {
        let candidate = parsed + 1;
        while (usedNums.has(String(candidate)) && candidate < 999) {
          candidate += 1;
        }
        nextNum = String(candidate);
      }
      const copy: TeamRosterEntry = {
        ...src,
        id:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `player-${Date.now()}`,
        name: src.name ? `${src.name} (2)` : "PLAYER",
        number: nextNum,
        isCaptain: false
      };
      return {
        ...curr,
        teamRoster: [...list, copy]
      };
    });
  },

  toggleCaptainRosterPlayer: (id) => {
    get().updateDesign((curr) => ({
      ...curr,
      teamRoster: (curr.teamRoster || []).map((r) =>
        r.id === id ? { ...r, isCaptain: !r.isCaptain } : r
      )
    }));
  },

  removeRosterPlayer: (id) => {
    get().updateDesign((curr) => ({
      ...curr,
      teamRoster: (curr.teamRoster || []).filter((r) => r.id !== id)
    }));
  },

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex <= 0) return;
    const nextIdx = historyIndex - 1;
    set({
      historyIndex: nextIdx,
      design: history[nextIdx]
    });
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    set({
      historyIndex: nextIdx,
      design: history[nextIdx]
    });
  },

  resetDesign: (fresh) => {
    const normalized: CustomizationDesign = {
      ...fresh,
      colours: normalizeDesignColours(fresh.colours),
      text: normalizeTextConfig(fresh.text)
    };
    set({
      design: normalized,
      history: [normalized],
      historyIndex: 0
    });
  },

  setActiveTab: (activeTab) => set({ activeTab }),
  setActiveZone: (activeZone) => set({ activeZone }),
  focusView: (cameraView) =>
    set((s) => ({ cameraView, viewTrigger: s.viewTrigger + 1 })),
  setViewMode: (viewMode) => set({ viewMode }),
  setLightingPreset: (lightingPreset) => set({ lightingPreset }),
  toggleAutoRotate: () => set((s) => ({ autoRotate: !s.autoRotate })),
  setValidationDrawerOpen: (validationDrawerOpen) => set({ validationDrawerOpen }),
  setPreferPoloGlb: (preferPoloGlb) => set({ preferPoloGlb }),
  setGlbDiagnosticMode: (glbDiagnosticMode) =>
    set((s) => ({
      glbDiagnosticMode,
      inspectedMaterialName: glbDiagnosticMode ? s.inspectedMaterialName : null
    })),
  setInspectedMaterialName: (inspectedMaterialName) => set({ inspectedMaterialName })
}));

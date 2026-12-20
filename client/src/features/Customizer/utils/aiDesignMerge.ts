import type { CustomizationDesign, PanelColourMap } from "../types/customization.types";
import type {
  CollarStyle,
  FabricId,
  LogoPlacementSlot,
  PatternId,
  SleeveStyle,
  TextConfig
} from "../types/garment.types";
import { normalizeDesignColours, normalizeTextConfig } from "../store/customizerStore";

export interface AILogoUpdatePatch {
  index: number;
  placement: LogoPlacementSlot;
  x?: number;
  y?: number;
  scale?: number;
}

export interface AIDesignPatch {
  colours?: Partial<PanelColourMap>;
  patternId?: PatternId;
  sleeveStyle?: SleeveStyle;
  collarStyle?: CollarStyle;
  fit?: string;
  fabric?: FabricId;
  size?: string;
  text?: Partial<TextConfig>;
  logoUpdate?: AILogoUpdatePatch;
}

export function hasAIDesignChanges(patch?: AIDesignPatch | null): boolean {
  if (!patch) return false;
  return Boolean(
    (patch.colours && Object.keys(patch.colours).length > 0) ||
      patch.patternId ||
      patch.sleeveStyle ||
      patch.collarStyle ||
      patch.fit ||
      patch.fabric ||
      patch.size ||
      (patch.text && Object.keys(patch.text).length > 0) ||
      patch.logoUpdate
  );
}

export function applyAIDesignPatch(
  currentDesign: CustomizationDesign,
  patch: AIDesignPatch | null | undefined
): CustomizationDesign {
  if (!patch) return currentDesign;

  const nextColours = patch.colours
    ? normalizeDesignColours({
        ...currentDesign.colours,
        ...patch.colours
      })
    : currentDesign.colours;

  const nextText = patch.text
    ? normalizeTextConfig({
        ...currentDesign.text,
        ...patch.text
      })
    : currentDesign.text;

  let nextLogos = currentDesign.logos || [];
  if (patch.logoUpdate && nextLogos.length > 0) {
    const idx = Math.min(nextLogos.length - 1, Math.max(0, Number(patch.logoUpdate.index) || 0));
    nextLogos = nextLogos.map((logo, i) =>
      i === idx
        ? {
            ...logo,
            placement: patch.logoUpdate!.placement || logo.placement,
            ...(typeof patch.logoUpdate!.x === "number" ? { x: patch.logoUpdate!.x } : {}),
            ...(typeof patch.logoUpdate!.y === "number" ? { y: patch.logoUpdate!.y } : {}),
            ...(typeof patch.logoUpdate!.scale === "number" ? { scale: patch.logoUpdate!.scale } : {})
          }
        : logo
    );
  }

  return {
    ...currentDesign,
    colours: nextColours,
    patternId: patch.patternId ?? currentDesign.patternId,
    sleeveStyle: patch.sleeveStyle ?? currentDesign.sleeveStyle,
    collarStyle: patch.collarStyle ?? currentDesign.collarStyle,
    fit: patch.fit ?? currentDesign.fit,
    fabric: patch.fabric ?? currentDesign.fabric,
    size: patch.size ?? currentDesign.size,
    text: nextText,
    logos: nextLogos
  };
}

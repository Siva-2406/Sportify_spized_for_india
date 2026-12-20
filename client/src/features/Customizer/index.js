export { CustomizerStudioShell } from "./components/CustomizerStudioShell";
export { GarmentIllustration2D } from "./components/GarmentIllustration2D";
export { ModelViewer } from "./engine/ModelViewer/ModelViewer";
export { FABRIC_PROFILES, getFabricProps } from "./engine/MaterialManager/MaterialManager";
export { PATTERN_LIBRARY } from "./engine/UVTextureManager/UVTextureManager";
export {
  createInitialDesign,
  useCustomizerStore,
  calculateDesignPricing,
  buildDesignExportSpec
} from "./store/customizerStore";
export {
  buildCartPayloadFromDesign,
  downloadDataUrl,
  downloadDesignSpecJson
} from "./services/designExportService";
export {
  generateSportAssetValidationReport,
  sanitizeSvgMarkup,
  validateUploadedArtwork
} from "./engine/ModelValidator";
export { GARMENT_ASSET_MANIFEST } from "./assets/manifest";

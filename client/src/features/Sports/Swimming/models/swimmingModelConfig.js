export const swimmingModelConfig = {
  sportId: "swimming",
  sportName: "Swimming",
  glbUrl: "/models/base_swimsuit.glb",
  modelPaths: {
    swimsuit: "/models/base_swimsuit.glb",
    jammers: "/models/base_jammers.glb",
    jersey: "/models/jersey_customizable.glb",
    tracksuit: "/models/base_tracksuit.glb"
  },
  defaultGarmentType: "swimsuit",
  defaultSleeveStyle: "sleeveless",
  defaultCollarStyle: "round",
  defaultFabric: "waterResistant",
  defaultColours: {
    body: "#0284C7",
    back: "#0284C7",
    secondary: "#0D1B2A",
    sleeves: "#0284C7",
    collar: "#FFFFFF",
    sidePanels: "#FF671F",
    shoulders: "#FFFFFF",
    trim: "#FFFFFF",
    waistband: "#046A38"
  },
  allowedPatterns: [
    "wave",
    "gradient",
    "radialGradient",
    "speedlines",
    "twoToneSplit",
    "tricolour",
    "diagonal",
    "zigzag",
    "solid"
  ],
  supportedFabrics: ["waterResistant", "compression", "stretch"]
};

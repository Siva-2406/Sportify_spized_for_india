export const athleticsModelConfig = {
  sportId: "athletics",
  sportName: "Athletics",
  glbUrl: "/models/base_sleeveless.glb",
  modelPaths: {
    singlet: "/models/base_sleeveless.glb",
    shorts: "/models/base_shorts.glb",
    trousers: "/models/base_trousers.glb",
    jersey: "/models/jersey_customizable.glb",
    tracksuit: "/models/base_tracksuit.glb"
  },
  defaultGarmentType: "singlet",
  defaultSleeveStyle: "sleeveless",
  defaultCollarStyle: "round",
  defaultFabric: "lightweight",
  defaultColours: {
    body: "#046A38",
    back: "#046A38",
    secondary: "#FF671F",
    sleeves: "#046A38",
    collar: "#FFFFFF",
    sidePanels: "#FFFFFF",
    shoulders: "#FF671F",
    trim: "#FFFFFF",
    waistband: "#0D1B2A"
  },
  allowedPatterns: [
    "speedlines",
    "gradient",
    "radialGradient",
    "chevron",
    "diagonal",
    "twoToneSplit",
    "tricolour",
    "stripes",
    "geometric",
    "digitalPixel",
    "solid"
  ],
  supportedFabrics: ["lightweight", "mesh", "compression"]
};

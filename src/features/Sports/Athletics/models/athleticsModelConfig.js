export const athleticsModelConfig = {
  sportId: "athletics",
  sportName: "Athletics",
  glbUrl: null,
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
    "diagonal",
    "tricolour",
    "stripes",
    "geometric",
    "solid"
  ],
  supportedFabrics: ["lightweight", "mesh", "compression"]
};

export const basketballModelConfig = {
  sportId: "basketball",
  sportName: "Basketball",
  glbUrl: null,
  defaultGarmentType: "singlet",
  defaultSleeveStyle: "sleeveless",
  defaultCollarStyle: "vneck",
  defaultFabric: "mesh",
  defaultColours: {
    body: "#0D1B2A",
    back: "#0D1B2A",
    secondary: "#FF671F",
    sleeves: "#0D1B2A",
    collar: "#FF671F",
    sidePanels: "#FFFFFF",
    shoulders: "#FF671F",
    trim: "#EAB308",
    waistband: "#FF671F"
  },
  allowedPatterns: [
    "geometric",
    "stripes",
    "diagonal",
    "gradient",
    "tricolour",
    "lightning",
    "solid"
  ],
  supportedFabrics: ["mesh", "lightweight", "polyester"]
};

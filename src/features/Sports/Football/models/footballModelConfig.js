export const footballModelConfig = {
  sportId: "football",
  sportName: "Football",
  glbUrl: null,
  defaultGarmentType: "jersey",
  defaultSleeveStyle: "half",
  defaultCollarStyle: "vneck",
  defaultFabric: "mesh",
  defaultColours: {
    body: "#1D4ED8",
    back: "#1D4ED8",
    secondary: "#FFFFFF",
    sleeves: "#1D4ED8",
    collar: "#FF671F",
    sidePanels: "#046A38",
    shoulders: "#FFFFFF",
    trim: "#FF671F",
    waistband: "#1D4ED8"
  },
  allowedPatterns: [
    "stripes",
    "horizontal",
    "diagonal",
    "gradient",
    "geometric",
    "abstract",
    "tricolour",
    "solid"
  ],
  supportedFabrics: ["mesh", "lightweight", "polyester"]
};

export const cricketModelConfig = {
  sportId: "cricket",
  sportName: "Cricket",
  glbUrl: null, // Drop-in custom GLB model integration point (assets/models/cricket/)
  defaultGarmentType: "jersey",
  defaultSleeveStyle: "half",
  defaultCollarStyle: "polo",
  defaultFabric: "mesh",
  defaultColours: {
    body: "#06038D",
    back: "#06038D",
    secondary: "#FF671F",
    sleeves: "#06038D",
    collar: "#FF671F",
    sidePanels: "#046A38",
    shoulders: "#FF671F",
    trim: "#FFFFFF",
    waistband: "#06038D"
  },
  allowedPatterns: [
    "solid",
    "diagonal",
    "speedlines",
    "stripes",
    "geometric",
    "honeycomb",
    "gradient",
    "tricolour"
  ],
  supportedFabrics: ["mesh", "microfiber", "polyester", "lightweight"]
};

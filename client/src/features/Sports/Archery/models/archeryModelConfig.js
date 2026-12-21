export const archeryModelConfig = {
  sportId: "archery",
  sportName: "Archery",
  glbUrl: "/models/polo_full_sleeve_refined.glb",
  modelPaths: {
    polo: "/models/t-shirt_polo_lengan_pendek.glb",
    jersey: "/models/jersey_premium_full.glb",
    trousers: "/models/base_trousers.glb",
    tracksuit: "/models/base_tracksuit.glb"
  },
  defaultGarmentType: "polo",
  defaultSleeveStyle: "half",
  defaultCollarStyle: "polo",
  defaultFabric: "lightweight",
  defaultColours: {
    body: "#0D1B2A",
    back: "#0D1B2A",
    secondary: "#FF671F",
    sleeves: "#0D1B2A",
    collar: "#FFFFFF",
    sidePanels: "#046A38",
    shoulders: "#FFFFFF",
    trim: "#FF671F",
    waistband: "#0D1B2A"
  },
  allowedPatterns: [
    "target",
    "geometric",
    "hexagons",
    "triangles",
    "chevron",
    "diagonal",
    "tricolour",
    "stripes",
    "pinstripes",
    "solid"
  ],
  supportedFabrics: ["lightweight", "cotton", "polyester"]
};

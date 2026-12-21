export const boxingModelConfig = {
  sportId: "boxing",
  sportName: "Boxing",
  glbUrl: "/models/jersey_round_neck_sleeveless.glb",
  modelPaths: {
    singlet: "/models/jersey_round_neck_sleeveless.glb",
    shorts: "/models/base_shorts.glb",
    jersey: "/models/jersey_customizable.glb",
    tracksuit: "/models/base_tracksuit.glb"
  },
  defaultGarmentType: "singlet",
  defaultSleeveStyle: "sleeveless",
  defaultCollarStyle: "round",
  defaultFabric: "mesh",
  defaultColours: {
    body: "#DC2626",
    back: "#DC2626",
    secondary: "#0F172A",
    sleeves: "#DC2626",
    collar: "#FFFFFF",
    sidePanels: "#FFFFFF",
    shoulders: "#0F172A",
    trim: "#EAB308",
    waistband: "#EAB308"
  },
  allowedPatterns: [
    "lightning",
    "stripes",
    "chevron",
    "diagonal",
    "twoToneSplit",
    "colorBlocks",
    "geometric",
    "tricolour",
    "gradient",
    "solid"
  ],
  supportedFabrics: ["mesh", "lightweight", "stretch"]
};

import { volleyballModelConfig } from "../models/volleyballModelConfig";

export const volleyballConfig = {
  id: "volleyball",
  slug: "volleyball",
  name: "Volleyball",
  categoryTag: "Net & Court",
  bannerAccent: "#C2410C",
  shortDescription: "Match jerseys with libero & captain styling, court shorts, sleeveless tops, and team tracksuits.",
  heroDescription: "Design high-stretch volleyball kits with high-contrast libero variations, front-and-back match numbers, and breathable mesh panels.",
  modelConfig: volleyballModelConfig,
  templates: [
    {
      id: "volleyball-jump-energy",
      name: "Jump Energy",
      patternId: "diagonal",
      sampleTeam: "KOCHI SPIKERS",
      textColour: "#FFFFFF",
      colours: { body: "#FF671F", secondary: "#0D1B2A", sidePanels: "#FFFFFF", trim: "#FFFFFF" }
    },
    {
      id: "volleyball-court-motion",
      name: "Court Motion",
      patternId: "geometric",
      sampleTeam: "CHENNAI BLITZ",
      textColour: "#FFFFFF",
      colours: { body: "#06038D", secondary: "#FF671F", sidePanels: "#FFFFFF", trim: "#FF671F" }
    },
    {
      id: "volleyball-power-orange",
      name: "Power Orange",
      patternId: "gradient",
      sampleTeam: "AHMEDABAD VB",
      textColour: "#FFFFFF",
      colours: { body: "#FF671F", secondary: "#7C2D12", sidePanels: "#EAB308", trim: "#FFFFFF" }
    },
    {
      id: "volleyball-team-blue",
      name: "Team Blue",
      patternId: "tricolour",
      sampleTeam: "BHARAT VOLLEY",
      textColour: "#FFFFFF",
      colours: { body: "#1D4ED8", secondary: "#FF671F", sidePanels: "#046A38", trim: "#FFFFFF" }
    },
    {
      id: "volleyball-dynamic-wave",
      name: "Dynamic Wave",
      patternId: "wave",
      sampleTeam: "CALICUT HEROES",
      textColour: "#FFFFFF",
      colours: { body: "#046A38", secondary: "#0D1B2A", sidePanels: "#FF671F", trim: "#FFFFFF" }
    }
  ],
  products: [
    {
      id: "volleyball-match-jersey",
      backendProductId: 10,
      name: "Spike Pro Volleyball Jersey",
      sport: "Volleyball",
      sportSlug: "volleyball",
      garmentType: "jersey",
      garmentLabel: "Match Jersey",
      price: 849,
      colour: "#FF671F",
      secondary: "#06038D",
      pattern: "wave",
      defaultFabric: "stretch",
      collarOptions: ["vneck", "round"],
      sleeveOptions: ["half", "full"],
      fits: ["Athletic Fit", "Regular Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "4-way stretch court jersey with contrast libero palette support and crisp chest/back numbering."
    },
    {
      id: "volleyball-sleeveless-jersey",
      backendProductId: 11,
      name: "AeroJump Sleeveless Jersey",
      sport: "Volleyball",
      sportSlug: "volleyball",
      garmentType: "singlet",
      garmentLabel: "Sleeveless Jersey",
      price: 799,
      colour: "#06038D",
      secondary: "#FF671F",
      pattern: "diagonal",
      defaultFabric: "lightweight",
      collarOptions: ["vneck", "round"],
      sleeveOptions: ["sleeveless"],
      fits: ["Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Unrestricted shoulder-cut sleeveless jersey built for explosive vertical reach."
    },
    {
      id: "volleyball-shorts",
      backendProductId: 11,
      name: "Court Flex Volleyball Shorts",
      sport: "Volleyball",
      sportSlug: "volleyball",
      garmentType: "shorts",
      garmentLabel: "Volleyball Shorts",
      price: 649,
      colour: "#0D1B2A",
      secondary: "#FF671F",
      pattern: "solid",
      defaultFabric: "stretch",
      fits: ["Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Stretch-knit match shorts engineered for floor dives and rapid lateral recovery."
    },
    {
      id: "volleyball-libero-jersey",
      backendProductId: 10,
      name: "FIVB Libero Contrast Jersey",
      sport: "Volleyball",
      sportSlug: "volleyball",
      garmentType: "jersey",
      garmentLabel: "Libero Jersey",
      price: 899,
      colour: "#FFFFFF",
      secondary: "#046A38",
      pattern: "tricolour",
      defaultFabric: "stretch",
      collarOptions: ["vneck", "round"],
      sleeveOptions: ["half", "full"],
      fits: ["Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Dedicated high-contrast libero jersey engineered to stand apart from outfield kits."
    },
    {
      id: "volleyball-tracksuit",
      backendProductId: 12,
      name: "Prime League Warm-Up Tracksuit",
      sport: "Volleyball",
      sportSlug: "volleyball",
      garmentType: "tracksuit",
      garmentLabel: "Tracksuit",
      price: 1549,
      colour: "#046A38",
      secondary: "#FFFFFF",
      pattern: "tricolour",
      defaultFabric: "polyester",
      fits: ["Regular Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Full-zip court arrival tracksuit jacket with team emblem and back city printing."
    }
  ]
};

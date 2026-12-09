import { tennisModelConfig } from "../models/tennisModelConfig";

export const tennisConfig = {
  id: "tennis",
  slug: "tennis",
  name: "Tennis",
  categoryTag: "Racquet Club",
  bannerAccent: "#046A38",
  shortDescription: "Court polos, match tees, pleated tennis skirts, pocketed shorts, and lawn club tracksuits.",
  heroDescription: "Design crisp club polos, pleated skirts, and match-day tennis shorts with classic lawn greens, tricolour piping, and club crests in 3D.",
  modelConfig: tennisModelConfig,
  templates: [
    {
      id: "tennis-court-classic",
      name: "Court Classic",
      patternId: "tricolour",
      sampleTeam: "INDIA TENNIS",
      textColour: "#0F172A",
      colours: { body: "#FFFFFF", secondary: "#046A38", sidePanels: "#FF671F", trim: "#046A38" }
    },
    {
      id: "tennis-wimbledon-inspired",
      name: "Lawn Green & White",
      patternId: "stripes",
      sampleTeam: "DLTA CLUB",
      textColour: "#0F172A",
      colours: { body: "#FFFFFF", secondary: "#046A38", sidePanels: "#046A38", trim: "#046A38" }
    },
    {
      id: "tennis-ace-motion",
      name: "Ace Motion",
      patternId: "diagonal",
      sampleTeam: "CHENNAI OPEN",
      textColour: "#FFFFFF",
      colours: { body: "#06038D", secondary: "#FF671F", sidePanels: "#FFFFFF", trim: "#FFFFFF" }
    },
    {
      id: "tennis-racket-geometry",
      name: "Racket Geometry",
      patternId: "grid",
      sampleTeam: "BENGALURU LAWN",
      textColour: "#FFFFFF",
      colours: { body: "#046A38", secondary: "#FFFFFF", sidePanels: "#FF671F", trim: "#FFFFFF" }
    },
    {
      id: "tennis-pro",
      name: "Tennis Pro",
      patternId: "geometric",
      sampleTeam: "CLAY COURT PRO",
      textColour: "#FFFFFF",
      colours: { body: "#FF671F", secondary: "#0D1B2A", sidePanels: "#FFFFFF", trim: "#FFFFFF" }
    }
  ],
  products: [
    {
      id: "tennis-club-polo",
      backendProductId: 16,
      name: "Grand Slam Club Tennis Polo",
      sport: "Tennis",
      sportSlug: "tennis",
      garmentType: "polo",
      garmentLabel: "Tennis Polo",
      price: 999,
      colour: "#FFFFFF",
      secondary: "#046A38",
      pattern: "tricolour",
      defaultFabric: "lightweight",
      collarOptions: ["polo", "zip"],
      sleeveOptions: ["half"],
      fits: ["Tailored Athletic Fit", "Regular Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Crisp white and lawn-green tennis polo with breathable underarm gussets and collar piping."
    },
    {
      id: "tennis-match-tee",
      backendProductId: 17,
      name: "Baseline Ace Match T-Shirt",
      sport: "Tennis",
      sportSlug: "tennis",
      garmentType: "jersey",
      garmentLabel: "Match T-Shirt",
      price: 849,
      colour: "#06038D",
      secondary: "#FF671F",
      pattern: "diagonal",
      defaultFabric: "lightweight",
      collarOptions: ["round", "vneck"],
      sleeveOptions: ["half"],
      fits: ["Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Lightweight sun-court crew neck engineered for long five-set matches."
    },
    {
      id: "tennis-pleated-skirt",
      backendProductId: 17,
      name: "Center Court Pleated Tennis Skirt",
      sport: "Tennis",
      sportSlug: "tennis",
      garmentType: "skirt",
      garmentLabel: "Tennis Skirt",
      price: 949,
      colour: "#FFFFFF",
      secondary: "#046A38",
      pattern: "stripes",
      defaultFabric: "stretch",
      fits: ["Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL"],
      description: "Classic pleated court skirt with contrast hem stripe and high-stretch waistband."
    },
    {
      id: "tennis-court-shorts",
      backendProductId: 18,
      name: "Deep-Pocket Match Tennis Shorts",
      sport: "Tennis",
      sportSlug: "tennis",
      garmentType: "shorts",
      garmentLabel: "Tennis Shorts",
      price: 799,
      colour: "#0D1B2A",
      secondary: "#FFFFFF",
      pattern: "solid",
      defaultFabric: "stretch",
      fits: ["Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Stretch-woven tennis shorts with ball-friendly pockets and clean side contrast trim."
    },
    {
      id: "tennis-tracksuit",
      backendProductId: 18,
      name: "Davis Club Warm-Up Tracksuit",
      sport: "Tennis",
      sportSlug: "tennis",
      garmentType: "tracksuit",
      garmentLabel: "Tracksuit",
      price: 1699,
      colour: "#046A38",
      secondary: "#FFFFFF",
      pattern: "tricolour",
      defaultFabric: "polyester",
      fits: ["Regular Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Full-zip club jacket tailored for cool morning court sessions and inter-club ties."
    }
  ]
};

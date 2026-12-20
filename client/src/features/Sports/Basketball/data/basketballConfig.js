import { basketballModelConfig } from "../models/basketballModelConfig";

export const basketballConfig = {
  id: "basketball",
  slug: "basketball",
  name: "Basketball",
  categoryTag: "Hardwood Court",
  bannerAccent: "#1E293B",
  shortDescription: "Sleeveless basketball jerseys, reversible practice kits, court shorts, and warm-up shooting tees.",
  heroDescription: "Build bold hardwood basketball kits with oversized front/back jersey numbers, contrast rib necklines, and reversible squad palettes in 3D.",
  modelConfig: basketballModelConfig,
  templates: [
    {
      id: "basketball-court-legend",
      name: "Court Legend",
      patternId: "stripes",
      sampleTeam: "MUMBAI HOOPS",
      textColour: "#FFFFFF",
      colours: { body: "#0D1B2A", secondary: "#FF671F", sidePanels: "#FFFFFF", trim: "#FF671F" }
    },
    {
      id: "basketball-streetball",
      name: "Streetball",
      patternId: "lightning",
      sampleTeam: "DELHI BALLERS",
      textColour: "#FFFFFF",
      colours: { body: "#111827", secondary: "#FF671F", sidePanels: "#046A38", trim: "#EAB308" }
    },
    {
      id: "basketball-dunk-motion",
      name: "Dunk Motion",
      patternId: "diagonal",
      sampleTeam: "CHENNAI SLAM",
      textColour: "#FFFFFF",
      colours: { body: "#06038D", secondary: "#FF671F", sidePanels: "#FFFFFF", trim: "#FFFFFF" }
    },
    {
      id: "basketball-champion-gold",
      name: "Champion Gold",
      patternId: "geometric",
      sampleTeam: "GOLD RINGS",
      textColour: "#0F172A",
      colours: { body: "#EAB308", secondary: "#0D1B2A", sidePanels: "#FFFFFF", trim: "#0D1B2A" }
    },
    {
      id: "basketball-urban-geometry",
      name: "Urban Geometry",
      patternId: "tricolour",
      sampleTeam: "BHARAT BALL",
      textColour: "#FFFFFF",
      colours: { body: "#046A38", secondary: "#FF671F", sidePanels: "#FFFFFF", trim: "#FF671F" }
    }
  ],
  products: [
    {
      id: "basketball-sleeveless-jersey",
      backendProductId: 7,
      name: "Hardwood Pro Sleeveless Jersey",
      sport: "Basketball",
      sportSlug: "basketball",
      garmentType: "singlet",
      garmentLabel: "Basketball Jersey",
      price: 899,
      colour: "#0D1B2A",
      secondary: "#FF671F",
      pattern: "geometric",
      defaultFabric: "mesh",
      collarOptions: ["vneck", "round"],
      sleeveOptions: ["sleeveless"],
      fits: ["Court Loose Fit", "Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL", "3XL"],
      description: "Wide-shoulder pinhole mesh basketball jersey with large front and back number zones."
    },
    {
      id: "basketball-reversible-jersey",
      backendProductId: 8,
      name: "Dual-Court Reversible Jersey",
      sport: "Basketball",
      sportSlug: "basketball",
      garmentType: "singlet",
      garmentLabel: "Reversible Jersey",
      reversible: true,
      price: 1099,
      colour: "#FF671F",
      secondary: "#0D1B2A",
      pattern: "stripes",
      defaultFabric: "mesh",
      collarOptions: ["vneck", "round"],
      sleeveOptions: ["sleeveless"],
      fits: ["Court Loose Fit"],
      sizes: ["S", "M", "L", "XL", "XXL", "3XL"],
      description: "Home & away double-layered reversible scrimmage jersey for academies and college teams."
    },
    {
      id: "basketball-court-shorts",
      backendProductId: 8,
      name: "Slam Pro Basketball Shorts",
      sport: "Basketball",
      sportSlug: "basketball",
      garmentType: "shorts",
      garmentLabel: "Basketball Shorts",
      price: 799,
      colour: "#0D1B2A",
      secondary: "#FF671F",
      pattern: "diagonal",
      defaultFabric: "mesh",
      fits: ["Relaxed Knee Fit"],
      sizes: ["S", "M", "L", "XL", "XXL", "3XL"],
      description: "Relaxed-cut mesh basketball shorts with wide drawstring waistband and bold side panels."
    },
    {
      id: "basketball-warmup-tee",
      backendProductId: 9,
      name: "Shooter Warm-Up Tee",
      sport: "Basketball",
      sportSlug: "basketball",
      garmentType: "jersey",
      garmentLabel: "Warm-Up T-Shirt",
      price: 749,
      colour: "#FFFFFF",
      secondary: "#06038D",
      pattern: "tricolour",
      defaultFabric: "lightweight",
      collarOptions: ["round"],
      sleeveOptions: ["half", "full"],
      fits: ["Regular Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Pre-tipoff shooting shirt featuring team name across the chest and clean sleeve crests."
    }
  ]
};

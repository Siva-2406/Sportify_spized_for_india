import { swimmingModelConfig } from "../models/swimmingModelConfig";

export const swimmingConfig = {
  id: "swimming",
  slug: "swimming",
  name: "Swimming",
  categoryTag: "Aquatics",
  bannerAccent: "#0369A1",
  shortDescription: "Hydrodynamic one-piece swimsuits with cap, men's competition jammers, training suits, and deck tracksuits.",
  heroDescription: "Customize chlorine-resistant swimsuits, jammers, and swim team deck wear with streamline aquatic wave graphics in 3D.",
  modelConfig: swimmingModelConfig,
  templates: [
    {
      id: "swimming-aqua-wave",
      name: "Aqua Wave",
      patternId: "wave",
      sampleTeam: "AQUA INDIA",
      textColour: "#FFFFFF",
      colours: { body: "#0284C7", secondary: "#0D1B2A", sidePanels: "#38BDF8", trim: "#FFFFFF" }
    },
    {
      id: "swimming-deep-blue",
      name: "Deep Blue",
      patternId: "gradient",
      sampleTeam: "BENGALURU SWIM",
      textColour: "#FFFFFF",
      colours: { body: "#06038D", secondary: "#0EA5E9", sidePanels: "#FFFFFF", trim: "#FF671F" }
    },
    {
      id: "swimming-ocean-motion",
      name: "Ocean Motion",
      patternId: "diagonal",
      sampleTeam: "COASTAL CLUB",
      textColour: "#FFFFFF",
      colours: { body: "#0F766E", secondary: "#0D1B2A", sidePanels: "#FFFFFF", trim: "#FF671F" }
    },
    {
      id: "swimming-water-ripple",
      name: "Water Ripple",
      patternId: "wave",
      sampleTeam: "POOL SHARKS",
      textColour: "#FFFFFF",
      colours: { body: "#0D1B2A", secondary: "#046A38", sidePanels: "#38BDF8", trim: "#FFFFFF" }
    },
    {
      id: "swimming-streamline-pro",
      name: "Streamline Pro",
      patternId: "tricolour",
      sampleTeam: "BHARAT AQUATICS",
      textColour: "#FFFFFF",
      colours: { body: "#0D1B2A", secondary: "#FF671F", sidePanels: "#046A38", trim: "#FFFFFF" }
    }
  ],
  products: [
    {
      id: "swimming-womens-swimsuit",
      backendProductId: 13,
      name: "HydroStream One-Piece Swimsuit + Cap",
      sport: "Swimming",
      sportSlug: "swimming",
      garmentType: "swimsuit",
      garmentLabel: "One-Piece Swimsuit",
      price: 1199,
      colour: "#0284C7",
      secondary: "#0D1B2A",
      pattern: "wave",
      defaultFabric: "waterResistant",
      fits: ["Compression Race Fit"],
      sizes: ["XS", "S", "M", "L", "XL"],
      description: "Chlorine-resistant athletic one-piece swimsuit with matching customizable swim cap."
    },
    {
      id: "swimming-mens-jammers",
      backendProductId: 14,
      name: "Apex Compression Swim Jammers",
      sport: "Swimming",
      sportSlug: "swimming",
      garmentType: "jammers",
      garmentLabel: "Competition Jammers",
      price: 949,
      colour: "#0D1B2A",
      secondary: "#0284C7",
      pattern: "speedlines",
      defaultFabric: "compression",
      fits: ["Hydrodynamic Compression"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Knee-length competition swim jammers with low-drag seam profiling and side graphic zones."
    },
    {
      id: "swimming-training-tee",
      backendProductId: 14,
      name: "Poolside Dry-Fit Training T-Shirt",
      sport: "Swimming",
      sportSlug: "swimming",
      garmentType: "jersey",
      garmentLabel: "Training T-Shirt",
      price: 849,
      colour: "#06038D",
      secondary: "#38BDF8",
      pattern: "wave",
      defaultFabric: "dryFit",
      collarOptions: ["round", "vneck"],
      sleeveOptions: ["half"],
      fits: ["Athletic Fit", "Regular Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Moisture-wicking pool-deck club T-shirt with aquatic wave print and team lettering."
    },
    {
      id: "swimming-deck-tracksuit",
      backendProductId: 15,
      name: "Poolside Warm-Up Tracksuit",
      sport: "Swimming",
      sportSlug: "swimming",
      garmentType: "tracksuit",
      garmentLabel: "Swim Tracksuit",
      price: 1599,
      colour: "#0D1B2A",
      secondary: "#0284C7",
      pattern: "wave",
      defaultFabric: "polyester",
      fits: ["Regular Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Fast-drying poolside jacket for pre-heat marshalling and medal ceremonies."
    },
    {
      id: "swimming-competitive-swimsuit",
      backendProductId: 13,
      name: "Velocity Competitive Race Swimsuit",
      sport: "Swimming",
      sportSlug: "swimming",
      garmentType: "swimsuit",
      garmentLabel: "Competitive Swimsuit",
      price: 1299,
      colour: "#06038D",
      secondary: "#FF671F",
      pattern: "tricolour",
      defaultFabric: "waterResistant",
      fits: ["Hydrodynamic Race Fit"],
      sizes: ["XS", "S", "M", "L", "XL"],
      description: "Finals-grade hydrodynamic competition swimsuit with high-cut leg arch and team cap."
    }
  ]
};

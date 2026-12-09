import { khoKhoModelConfig } from "../models/khoKhoModelConfig";

export const khoKhoConfig = {
  id: "kho-kho",
  slug: "kho-kho",
  name: "Kho-Kho",
  categoryTag: "Indian Heritage Speed",
  bannerAccent: "#D94F04",
  shortDescription: "Ultra-light sprint jerseys, agile shorts, training tees, and squad tracksuits for Kho-Kho teams.",
  heroDescription: "Engineered for lightning-fast pole dives and rapid turns. Customize breathable Kho-Kho kits with dynamic speedlines, squad names, and crisp back numbers.",
  modelConfig: khoKhoModelConfig,
  templates: [
    {
      id: "khokho-speed-runner",
      name: "Speed Runner",
      patternId: "speedlines",
      sampleTeam: "MAHARASHTRA",
      textColour: "#FFFFFF",
      colours: { body: "#FF671F", secondary: "#0D1B2A", sidePanels: "#FFFFFF", trim: "#FFFFFF" }
    },
    {
      id: "khokho-track-motion",
      name: "Track Motion",
      patternId: "diagonal",
      sampleTeam: "DELHI CHASERS",
      textColour: "#FFFFFF",
      colours: { body: "#0D1B2A", secondary: "#FF671F", sidePanels: "#046A38", trim: "#FF671F" }
    },
    {
      id: "khokho-energy-orange",
      name: "Energy Orange",
      patternId: "gradient",
      sampleTeam: "PUNE RUNNERS",
      textColour: "#FFFFFF",
      colours: { body: "#FF671F", secondary: "#9A3412", sidePanels: "#FFFFFF", trim: "#0D1B2A" }
    },
    {
      id: "khokho-blue-sprint",
      name: "Blue Sprint",
      patternId: "geometric",
      sampleTeam: "KARNATAKA KK",
      textColour: "#FFFFFF",
      colours: { body: "#06038D", secondary: "#38BDF8", sidePanels: "#FFFFFF", trim: "#FF671F" }
    },
    {
      id: "khokho-traditional-modern",
      name: "Traditional Modern",
      patternId: "tricolour",
      sampleTeam: "BHARAT KHO",
      textColour: "#FFFFFF",
      colours: { body: "#046A38", secondary: "#FF671F", sidePanels: "#FFFFFF", trim: "#FF671F" }
    }
  ],
  products: [
    {
      id: "khokho-match-jersey",
      backendProductId: 13,
      name: "Chaser Pro Kho-Kho Jersey",
      sport: "Kho-Kho",
      sportSlug: "kho-kho",
      garmentType: "jersey",
      garmentLabel: "Kho-Kho Jersey",
      price: 749,
      colour: "#FF671F",
      secondary: "#0D1B2A",
      pattern: "speedlines",
      defaultFabric: "lightweight",
      collarOptions: ["round", "vneck"],
      sleeveOptions: ["half", "sleeveless"],
      fits: ["Athletic Fit", "Regular Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Featherweight match jersey built for high-cadence sprinting and rapid direction changes."
    },
    {
      id: "khokho-sprint-shorts",
      backendProductId: 14,
      name: "Pole-Dive Agile Shorts",
      sport: "Kho-Kho",
      sportSlug: "kho-kho",
      garmentType: "shorts",
      garmentLabel: "Kho-Kho Shorts",
      price: 599,
      colour: "#0D1B2A",
      secondary: "#FF671F",
      pattern: "diagonal",
      defaultFabric: "stretch",
      fits: ["Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "4-way stretch shorts with reinforced side seams and contrast hem piping."
    },
    {
      id: "khokho-training-tee",
      backendProductId: 14,
      name: "Academy Velocity Training Tee",
      sport: "Kho-Kho",
      sportSlug: "kho-kho",
      garmentType: "jersey",
      garmentLabel: "Training T-Shirt",
      price: 649,
      colour: "#046A38",
      secondary: "#FFFFFF",
      pattern: "tricolour",
      defaultFabric: "mesh",
      collarOptions: ["round"],
      sleeveOptions: ["half"],
      fits: ["Regular Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Ventilated practice tee suited for school, university, and state camps."
    },
    {
      id: "khokho-tracksuit",
      backendProductId: 15,
      name: "State Squad Kho-Kho Tracksuit",
      sport: "Kho-Kho",
      sportSlug: "kho-kho",
      garmentType: "tracksuit",
      garmentLabel: "Tracksuit",
      price: 1399,
      colour: "#0D1B2A",
      secondary: "#FF671F",
      pattern: "tricolour",
      defaultFabric: "polyester",
      fits: ["Regular Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Full-zip warm-up tracksuit top featuring team crest and tricolour shoulder stripe."
    },
    {
      id: "khokho-tshirt",
      backendProductId: 13,
      name: "Sprint Performance Kho-Kho T-Shirt",
      sport: "Kho-Kho",
      sportSlug: "kho-kho",
      garmentType: "jersey",
      garmentLabel: "Kho-Kho T-Shirt",
      price: 699,
      colour: "#06038D",
      secondary: "#FF671F",
      pattern: "honeycomb",
      defaultFabric: "microfiber",
      collarOptions: ["round", "vneck"],
      sleeveOptions: ["half"],
      fits: ["Athletic Fit", "Regular Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Quick-dry everyday Kho-Kho T-shirt tailored for school, college, and zonal tournaments."
    }
  ]
};

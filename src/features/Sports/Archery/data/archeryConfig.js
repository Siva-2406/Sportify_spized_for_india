import { archeryModelConfig } from "../models/archeryModelConfig";

export const archeryConfig = {
  id: "archery",
  slug: "archery",
  name: "Archery",
  categoryTag: "Precision Target",
  bannerAccent: "#0F172A",
  shortDescription: "Competition polos, shooting tees, outdoor trousers, and range tracksuits built for focus and sleeve clearance.",
  heroDescription: "Design precision archery uniforms engineered for clean bow-arm clearance, sun comfort, and federation-ready country or academy branding.",
  modelConfig: archeryModelConfig,
  templates: [
    {
      id: "archery-target-precision",
      name: "Target Precision",
      patternId: "target",
      sampleTeam: "INDIA ARCHERY",
      textColour: "#FFFFFF",
      colours: { body: "#0D1B2A", secondary: "#FF671F", sidePanels: "#FFFFFF", trim: "#EAB308" }
    },
    {
      id: "archery-bullseye",
      name: "Bullseye",
      patternId: "target",
      sampleTeam: "GOLD RING",
      textColour: "#FFFFFF",
      colours: { body: "#06038D", secondary: "#EAB308", sidePanels: "#DC2626", trim: "#FFFFFF" }
    },
    {
      id: "archery-focus-blue",
      name: "Focus Blue",
      patternId: "diagonal",
      sampleTeam: "JHARKHAND AC",
      textColour: "#FFFFFF",
      colours: { body: "#1E3A8A", secondary: "#38BDF8", sidePanels: "#FFFFFF", trim: "#FFFFFF" }
    },
    {
      id: "archery-precision-black",
      name: "Precision Black",
      patternId: "geometric",
      sampleTeam: "RECURVE PRO",
      textColour: "#FFFFFF",
      colours: { body: "#111827", secondary: "#FF671F", sidePanels: "#046A38", trim: "#FF671F" }
    },
    {
      id: "archery-arrow-motion",
      name: "Arrow Motion",
      patternId: "tricolour",
      sampleTeam: "BHARAT RANGE",
      textColour: "#0F172A",
      colours: { body: "#FFFFFF", secondary: "#FF671F", sidePanels: "#046A38", trim: "#06038D" }
    }
  ],
  products: [
    {
      id: "archery-comp-polo",
      backendProductId: 16,
      name: "Bullseye Pro Competition Polo",
      sport: "Archery",
      sportSlug: "archery",
      garmentType: "polo",
      garmentLabel: "Archery Polo",
      price: 949,
      colour: "#0D1B2A",
      secondary: "#FF671F",
      pattern: "target",
      defaultFabric: "lightweight",
      collarOptions: ["polo", "zip"],
      sleeveOptions: ["half", "full"],
      fits: ["Slim Sleeve Fit", "Regular Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Close-cut sleeve competition polo with customizable chest emblem and back country name."
    },
    {
      id: "archery-comp-tee",
      backendProductId: 17,
      name: "Range Focus Competition Tee",
      sport: "Archery",
      sportSlug: "archery",
      garmentType: "jersey",
      garmentLabel: "Competition T-Shirt",
      price: 799,
      colour: "#06038D",
      secondary: "#EAB308",
      pattern: "geometric",
      defaultFabric: "mesh",
      collarOptions: ["round", "vneck"],
      sleeveOptions: ["half"],
      fits: ["Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "UV-friendly lightweight shooting tee with smooth shoulder seams for chest guard comfort."
    },
    {
      id: "archery-training-trousers",
      backendProductId: 18,
      name: "Outdoor Range Trousers",
      sport: "Archery",
      sportSlug: "archery",
      garmentType: "trousers",
      garmentLabel: "Training Trousers",
      price: 1099,
      colour: "#111827",
      secondary: "#FF671F",
      pattern: "solid",
      defaultFabric: "polyester",
      fits: ["Regular Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Breathable outdoor range trousers designed for long tournament days and quiver belt stability."
    },
    {
      id: "archery-tracksuit",
      backendProductId: 18,
      name: "Federation Archery Tracksuit",
      sport: "Archery",
      sportSlug: "archery",
      garmentType: "tracksuit",
      garmentLabel: "Tracksuit",
      price: 1599,
      colour: "#046A38",
      secondary: "#FFFFFF",
      pattern: "tricolour",
      defaultFabric: "polyester",
      fits: ["Regular Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Full-zip range jacket featuring crisp tricolour accents and space for state federation badges."
    },
    {
      id: "archery-performance-shirt",
      backendProductId: 17,
      name: "Bowline Performance Shirt",
      sport: "Archery",
      sportSlug: "archery",
      garmentType: "jersey",
      garmentLabel: "Performance Shirt",
      price: 849,
      colour: "#111827",
      secondary: "#FF671F",
      pattern: "target",
      defaultFabric: "microfiber",
      collarOptions: ["zip", "polo", "round"],
      sleeveOptions: ["half", "full"],
      fits: ["Slim Sleeve Fit", "Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Articulated quarter-zip / round-neck archery shirt built for zero bowstring interference."
    }
  ]
};

import { cricketModelConfig } from "../models/cricketModelConfig";

export const cricketConfig = {
  id: "cricket",
  slug: "cricket",
  name: "Cricket",
  categoryTag: "Bat & Ball",
  bannerAccent: "#06038D",
  shortDescription: "Match jerseys, tailored trousers, training tees, and team tracksuits engineered for Indian summers.",
  heroDescription: "Design custom Indian cricket team jerseys, collared polos, practice vests, and match trousers with breathable mesh textures and 3D player personalization.",
  modelConfig: cricketModelConfig,
  templates: [
    {
      id: "cricket-classic-blue",
      name: "Classic Blue",
      patternId: "diagonal",
      sampleTeam: "BHARAT XI",
      textColour: "#FFFFFF",
      colours: { body: "#06038D", secondary: "#FF671F", sidePanels: "#FF671F", shoulders: "#FF671F", trim: "#FFFFFF" }
    },
    {
      id: "cricket-tricolour",
      name: "Indian Tricolour Inspired",
      patternId: "tricolour",
      sampleTeam: "INDIA CLUB",
      textColour: "#FFFFFF",
      colours: { body: "#0F172A", secondary: "#FF671F", sidePanels: "#046A38", shoulders: "#FF671F", trim: "#FFFFFF" }
    },
    {
      id: "cricket-royal-stripes",
      name: "Royal Stripes",
      patternId: "stripes",
      sampleTeam: "CHENNAI KINGS",
      textColour: "#FFFFFF",
      colours: { body: "#1D4ED8", secondary: "#EAB308", sidePanels: "#EAB308", shoulders: "#1D4ED8", trim: "#FFFFFF" }
    },
    {
      id: "cricket-dynamic-thunder",
      name: "Dynamic Thunder",
      patternId: "speedlines",
      sampleTeam: "MUMBAI STRIKERS",
      textColour: "#FFFFFF",
      colours: { body: "#0D1B2A", secondary: "#0284C7", sidePanels: "#FF671F", shoulders: "#0284C7", trim: "#FF671F" }
    },
    {
      id: "cricket-modern-gradient",
      name: "Modern Gradient",
      patternId: "gradient",
      sampleTeam: "DECCAN XI",
      textColour: "#FFFFFF",
      colours: { body: "#046A38", secondary: "#0D1B2A", sidePanels: "#FF671F", shoulders: "#046A38", trim: "#FFFFFF" }
    }
  ],
  products: [
    {
      id: "cricket-match-jersey",
      backendProductId: 4,
      name: "Power Play Match Jersey",
      sport: "Cricket",
      sportSlug: "cricket",
      garmentType: "jersey",
      garmentLabel: "Cricket Jersey",
      price: 999,
      colour: "#06038D",
      secondary: "#FF671F",
      pattern: "diagonal",
      defaultFabric: "mesh",
      collarOptions: ["polo", "round", "vneck"],
      sleeveOptions: ["half", "full", "sleeveless"],
      fits: ["Athletic Fit", "Regular Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL", "3XL"],
      description: "Breathable match jersey with polo, V-neck or round collar and customizable side mesh panels."
    },
    {
      id: "cricket-long-sleeve-jersey",
      backendProductId: 4,
      name: "Test Pro Long-Sleeve Jersey",
      sport: "Cricket",
      sportSlug: "cricket",
      garmentType: "jersey",
      garmentLabel: "Long-Sleeve Jersey",
      price: 1149,
      colour: "#FFFFFF",
      secondary: "#06038D",
      pattern: "solid",
      defaultFabric: "dryFit",
      collarOptions: ["polo", "round", "vneck"],
      sleeveOptions: ["full"],
      fits: ["Athletic Fit", "Regular Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL", "3XL"],
      description: "Full-sleeve UV-shielded cricket jersey with breathable underarm mesh and polo collar."
    },
    {
      id: "cricket-trousers",
      backendProductId: 5,
      name: "Boundary King Match Trousers",
      sport: "Cricket",
      sportSlug: "cricket",
      garmentType: "trousers",
      garmentLabel: "Cricket Trousers",
      price: 1199,
      colour: "#0D1B2A",
      secondary: "#FF671F",
      pattern: "solid",
      defaultFabric: "polyester",
      fits: ["Tapered Athletic", "Regular Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Full-length tapered cricket trousers with contrast waistband and athletic leg stripes."
    },
    {
      id: "cricket-training-tee",
      backendProductId: 6,
      name: "Pitch Master Training T-Shirt",
      sport: "Cricket",
      sportSlug: "cricket",
      garmentType: "jersey",
      garmentLabel: "Training T-Shirt",
      price: 1399,
      colour: "#046A38",
      secondary: "#FFFFFF",
      pattern: "speedlines",
      defaultFabric: "lightweight",
      collarOptions: ["round", "vneck"],
      sleeveOptions: ["half", "sleeveless"],
      fits: ["Athletic Fit", "Relaxed Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Lightweight net-session training tee with raglan shoulder styling and moisture-ready feel."
    },
    {
      id: "cricket-tracksuit",
      backendProductId: 6,
      name: "Pavilion Pro Team Tracksuit",
      sport: "Cricket",
      sportSlug: "cricket",
      garmentType: "tracksuit",
      garmentLabel: "Team Tracksuit",
      price: 1399,
      colour: "#0F172A",
      secondary: "#FF671F",
      pattern: "tricolour",
      defaultFabric: "polyester",
      fits: ["Regular Fit", "Athletic Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Full-zip cricket team travel and warm-up jacket with stand collar and club crest space."
    }
  ]
};

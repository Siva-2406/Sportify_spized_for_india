import { chessModelConfig } from "../models/chessModelConfig";

export const chessConfig = {
  id: "chess",
  slug: "chess",
  name: "Chess",
  categoryTag: "Mind Sport Club",
  bannerAccent: "#111827",
  shortDescription: "Tournament club polos, chess academy T-shirts, Olympiad jerseys, and team jackets with board motifs.",
  heroDescription: "Equip chess academies, school teams, and FIDE tournament squads with sharp polos, tees, and club jackets featuring subtle chessboard patterns.",
  modelConfig: chessModelConfig,
  templates: [
    {
      id: "chess-royal-chess",
      name: "Royal Chess",
      patternId: "chessboard",
      sampleTeam: "CHENNAI GM",
      textColour: "#FFFFFF",
      colours: { body: "#0F172A", secondary: "#1E293B", sidePanels: "#EAB308", trim: "#EAB308" }
    },
    {
      id: "chess-black-and-white",
      name: "Black and White",
      patternId: "chessboard",
      sampleTeam: "CHECKMATE CLUB",
      textColour: "#0F172A",
      colours: { body: "#FFFFFF", secondary: "#0F172A", sidePanels: "#0F172A", trim: "#FF671F" }
    },
    {
      id: "chess-king-strategy",
      name: "King Strategy",
      patternId: "tricolour",
      sampleTeam: "INDIA CHESS",
      textColour: "#FFFFFF",
      colours: { body: "#06038D", secondary: "#FF671F", sidePanels: "#046A38", trim: "#FFFFFF" }
    },
    {
      id: "chess-knight-pattern",
      name: "Knight Pattern",
      patternId: "grid",
      sampleTeam: "ENDGAME XI",
      textColour: "#FFFFFF",
      colours: { body: "#046A38", secondary: "#FFFFFF", sidePanels: "#FF671F", trim: "#FFFFFF" }
    },
    {
      id: "chess-grandmaster-minimal",
      name: "Grandmaster Minimal",
      patternId: "solid",
      sampleTeam: "OLYMPIAD TEAM",
      textColour: "#FFFFFF",
      colours: { body: "#111827", secondary: "#FF671F", sidePanels: "#046A38", trim: "#FF671F" }
    }
  ],
  products: [
    {
      id: "chess-club-polo",
      backendProductId: 16,
      name: "Grandmaster Club Polo",
      sport: "Chess",
      sportSlug: "chess",
      garmentType: "polo",
      garmentLabel: "Chess Club Polo",
      price: 899,
      colour: "#0F172A",
      secondary: "#EAB308",
      pattern: "chessboard",
      defaultFabric: "cotton",
      collarOptions: ["polo", "zip"],
      sleeveOptions: ["half", "full"],
      fits: ["Regular Fit", "Tailored Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL", "3XL"],
      description: "Smart tournament-hall polo with breathable cotton blend and subtle board motif."
    },
    {
      id: "chess-club-tee",
      backendProductId: 17,
      name: "Academy Opening T-Shirt",
      sport: "Chess",
      sportSlug: "chess",
      garmentType: "jersey",
      garmentLabel: "Club T-Shirt",
      price: 699,
      colour: "#FFFFFF",
      secondary: "#0F172A",
      pattern: "chessboard",
      defaultFabric: "cotton",
      collarOptions: ["round", "vneck"],
      sleeveOptions: ["half"],
      fits: ["Regular Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Comfortable cotton-rich academy T-shirt for rapid, blitz, and classical events."
    },
    {
      id: "chess-tournament-jersey",
      backendProductId: 17,
      name: "Olympiad Squad Jersey",
      sport: "Chess",
      sportSlug: "chess",
      garmentType: "jersey",
      garmentLabel: "Tournament Jersey",
      price: 849,
      colour: "#06038D",
      secondary: "#FF671F",
      pattern: "tricolour",
      defaultFabric: "lightweight",
      collarOptions: ["polo", "vneck"],
      sleeveOptions: ["half"],
      fits: ["Regular Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Lightweight team uniform engineered for long six-hour classical rounds."
    },
    {
      id: "chess-club-jacket",
      backendProductId: 18,
      name: "Federation Chess Club Jacket",
      sport: "Chess",
      sportSlug: "chess",
      garmentType: "tracksuit",
      garmentLabel: "Club Jacket",
      price: 1599,
      colour: "#111827",
      secondary: "#FF671F",
      pattern: "grid",
      defaultFabric: "polyester",
      fits: ["Regular Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Clean-cut travel and air-conditioned tournament hall jacket with custom crest zone."
    },
    {
      id: "chess-sweatshirt",
      backendProductId: 18,
      name: "Grandmaster Club Sweatshirt",
      sport: "Chess",
      sportSlug: "chess",
      garmentType: "tracksuit",
      garmentLabel: "Club Sweatshirt",
      price: 1399,
      colour: "#0F172A",
      secondary: "#EAB308",
      pattern: "chessboard",
      defaultFabric: "cotton",
      collarOptions: ["round", "zip"],
      sleeveOptions: ["full"],
      fits: ["Regular Fit", "Relaxed Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Warm soft-knit club sweatshirt engineered for chilled tournament halls and academy travel."
    }
  ]
};

import { hockeyModelConfig } from "../models/hockeyModelConfig";

export const hockeyConfig = {
  id: "hockey",
  slug: "hockey",
  name: "Hockey",
  categoryTag: "National Turf",
  bannerAccent: "#06038D",
  shortDescription: "Field hockey jerseys, turf shorts, long-sleeve goalkeeper kits, and squad tracksuits.",
  heroDescription: "Honour India's turf legacy with custom field hockey jerseys, goalkeeper tops, and numbered match shorts tailored for clubs and colleges.",
  modelConfig: hockeyModelConfig,
  templates: [
    {
      id: "hockey-field-motion",
      name: "Field Motion",
      patternId: "tricolour",
      sampleTeam: "ODISHA TURF",
      textColour: "#FFFFFF",
      colours: { body: "#06038D", secondary: "#FF671F", sidePanels: "#046A38", trim: "#FFFFFF" }
    },
    {
      id: "hockey-stick-speed",
      name: "Stick Speed",
      patternId: "speedlines",
      sampleTeam: "PUNJAB XI",
      textColour: "#FFFFFF",
      colours: { body: "#FF671F", secondary: "#0D1B2A", sidePanels: "#FFFFFF", trim: "#FFFFFF" }
    },
    {
      id: "hockey-power-green",
      name: "Power Green",
      patternId: "diagonal",
      sampleTeam: "COORG HOCKEY",
      textColour: "#FFFFFF",
      colours: { body: "#046A38", secondary: "#FFFFFF", sidePanels: "#FF671F", trim: "#FFFFFF" }
    },
    {
      id: "hockey-blue-attack",
      name: "Blue Attack",
      patternId: "stripes",
      sampleTeam: "CHAK DE XI",
      textColour: "#FFFFFF",
      colours: { body: "#1D4ED8", secondary: "#0D1B2A", sidePanels: "#FF671F", trim: "#FFFFFF" }
    },
    {
      id: "hockey-geometric-pro",
      name: "Geometric Pro",
      patternId: "geometric",
      sampleTeam: "HARYANA TURF",
      textColour: "#FFFFFF",
      colours: { body: "#0D1B2A", secondary: "#046A38", sidePanels: "#FF671F", trim: "#EAB308" }
    }
  ],
  products: [
    {
      id: "hockey-match-jersey",
      backendProductId: 1,
      name: "Astroturf Pro Hockey Jersey",
      sport: "Hockey",
      sportSlug: "hockey",
      garmentType: "jersey",
      garmentLabel: "Hockey Jersey",
      price: 899,
      colour: "#06038D",
      secondary: "#FF671F",
      pattern: "tricolour",
      defaultFabric: "mesh",
      collarOptions: ["vneck", "round", "polo"],
      sleeveOptions: ["half", "full"],
      fits: ["Athletic Fit", "Regular Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "High-ventilation astroturf jersey with tricolour piping and bold player number placement."
    },
    {
      id: "hockey-turf-shorts",
      backendProductId: 2,
      name: "Turf Strike Hockey Shorts",
      sport: "Hockey",
      sportSlug: "hockey",
      garmentType: "shorts",
      garmentLabel: "Hockey Shorts",
      price: 699,
      colour: "#0D1B2A",
      secondary: "#FF671F",
      pattern: "solid",
      defaultFabric: "polyester",
      fits: ["Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Abrasion-resistant match shorts designed for dynamic lunges and low-stance defending."
    },
    {
      id: "hockey-training-tee",
      backendProductId: 1,
      name: "Turf Drill Training T-Shirt",
      sport: "Hockey",
      sportSlug: "hockey",
      garmentType: "jersey",
      garmentLabel: "Training T-Shirt",
      price: 749,
      colour: "#046A38",
      secondary: "#FFFFFF",
      pattern: "speedlines",
      defaultFabric: "dryFit",
      collarOptions: ["round"],
      sleeveOptions: ["half"],
      fits: ["Regular Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Lightweight practice T-shirt built for astroturf stick-work and agility drills."
    },
    {
      id: "hockey-gk-jersey",
      backendProductId: 2,
      name: "Wall Guard Goalkeeper Jersey",
      sport: "Hockey",
      sportSlug: "hockey",
      garmentType: "jersey",
      garmentLabel: "Goalkeeper Jersey",
      price: 1099,
      colour: "#FF671F",
      secondary: "#0D1B2A",
      pattern: "geometric",
      defaultFabric: "polyester",
      collarOptions: ["round", "vneck"],
      sleeveOptions: ["full"],
      fits: ["Oversized Pad Fit"],
      sizes: ["M", "L", "XL", "XXL", "3XL"],
      description: "Generously cut long-sleeve goalkeeper smock built to layer cleanly over body armour."
    },
    {
      id: "hockey-tracksuit",
      backendProductId: 3,
      name: "National Turf Squad Tracksuit",
      sport: "Hockey",
      sportSlug: "hockey",
      garmentType: "tracksuit",
      garmentLabel: "Tracksuit",
      price: 1599,
      colour: "#06038D",
      secondary: "#FFFFFF",
      pattern: "diagonal",
      defaultFabric: "polyester",
      fits: ["Regular Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Team anthem and travel tracksuit featuring stand collar and full crest customization."
    }
  ]
};

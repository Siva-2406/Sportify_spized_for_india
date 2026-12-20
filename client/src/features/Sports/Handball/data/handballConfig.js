import { handballModelConfig } from "../models/handballModelConfig";

export const handballConfig = {
  id: "handball",
  slug: "handball",
  name: "Handball",
  categoryTag: "Indoor Contact",
  bannerAccent: "#B91C1C",
  shortDescription: "Tear-resistant handball jerseys, agile shorts, long-sleeve goalkeeper kits, and team tracksuits.",
  heroDescription: "Construct durable, grab-resistant handball kits for Indian university, club, and premier league teams with live 3D editing.",
  modelConfig: handballModelConfig,
  templates: [
    {
      id: "handball-fast-break",
      name: "Fast Break",
      patternId: "speedlines",
      sampleTeam: "JAIPUR PATRIOTS",
      textColour: "#FFFFFF",
      colours: { body: "#DC2626", secondary: "#0D1B2A", sidePanels: "#FFFFFF", trim: "#FFFFFF" }
    },
    {
      id: "handball-throw-motion",
      name: "Throw Motion",
      patternId: "diagonal",
      sampleTeam: "MAHARASHTRA HB",
      textColour: "#FFFFFF",
      colours: { body: "#FF671F", secondary: "#06038D", sidePanels: "#FFFFFF", trim: "#FFFFFF" }
    },
    {
      id: "handball-power-red",
      name: "Power Red",
      patternId: "geometric",
      sampleTeam: "GOLDEN EAGLES",
      textColour: "#FFFFFF",
      colours: { body: "#B91C1C", secondary: "#111827", sidePanels: "#EAB308", trim: "#EAB308" }
    },
    {
      id: "handball-court-energy",
      name: "Court Energy",
      patternId: "tricolour",
      sampleTeam: "BHARAT HANDBALL",
      textColour: "#FFFFFF",
      colours: { body: "#046A38", secondary: "#FF671F", sidePanels: "#FFFFFF", trim: "#FF671F" }
    },
    {
      id: "handball-dynamic-blue",
      name: "Dynamic Blue",
      patternId: "stripes",
      sampleTeam: "TELUGU TALONS",
      textColour: "#FFFFFF",
      colours: { body: "#1D4ED8", secondary: "#0D1B2A", sidePanels: "#38BDF8", trim: "#FFFFFF" }
    }
  ],
  products: [
    {
      id: "handball-match-jersey",
      backendProductId: 1,
      name: "FastBreak Pro Handball Jersey",
      sport: "Handball",
      sportSlug: "handball",
      garmentType: "jersey",
      garmentLabel: "Handball Jersey",
      price: 899,
      colour: "#DC2626",
      secondary: "#0D1B2A",
      pattern: "speedlines",
      defaultFabric: "stretch",
      collarOptions: ["round", "vneck"],
      sleeveOptions: ["half"],
      fits: ["Reinforced Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Reinforced double-stitched handball jersey engineered to withstand high-contact defending."
    },
    {
      id: "handball-shorts",
      backendProductId: 2,
      name: "Court Grip Handball Shorts",
      sport: "Handball",
      sportSlug: "handball",
      garmentType: "shorts",
      garmentLabel: "Handball Shorts",
      price: 699,
      colour: "#0D1B2A",
      secondary: "#DC2626",
      pattern: "solid",
      defaultFabric: "polyester",
      fits: ["Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Lightweight woven match shorts with resin-friendly fabric finish and contrast trim."
    },
    {
      id: "handball-gk-jersey",
      backendProductId: 2,
      name: "Reflex Long-Sleeve Goalkeeper Top",
      sport: "Handball",
      sportSlug: "handball",
      garmentType: "jersey",
      garmentLabel: "Goalkeeper Jersey",
      price: 1099,
      colour: "#046A38",
      secondary: "#FFFFFF",
      pattern: "geometric",
      defaultFabric: "polyester",
      collarOptions: ["round"],
      sleeveOptions: ["full"],
      fits: ["Regular Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Full-sleeve contrast goalkeeper top built for wide-stance shot blocking."
    },
    {
      id: "handball-training-tee",
      backendProductId: 1,
      name: "Arena Practice Training T-Shirt",
      sport: "Handball",
      sportSlug: "handball",
      garmentType: "jersey",
      garmentLabel: "Training T-Shirt",
      price: 749,
      colour: "#0D1B2A",
      secondary: "#FF671F",
      pattern: "speedlines",
      defaultFabric: "dryFit",
      collarOptions: ["round"],
      sleeveOptions: ["half"],
      fits: ["Regular Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Breathable team practice tee for indoor shooting and fast-break drills."
    },
    {
      id: "handball-tracksuit",
      backendProductId: 3,
      name: "Premier Handball Squad Tracksuit",
      sport: "Handball",
      sportSlug: "handball",
      garmentType: "tracksuit",
      garmentLabel: "Tracksuit",
      price: 1599,
      colour: "#0D1B2A",
      secondary: "#FF671F",
      pattern: "tricolour",
      defaultFabric: "polyester",
      fits: ["Regular Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Full-zip warm-up tracksuit top with tricolour trim and team emblem customization."
    }
  ]
};

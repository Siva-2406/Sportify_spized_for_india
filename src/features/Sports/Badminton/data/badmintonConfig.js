import { badmintonModelConfig } from "../models/badmintonModelConfig";

export const badmintonConfig = {
  id: "badminton",
  slug: "badminton",
  name: "Badminton",
  categoryTag: "Indoor Court",
  bannerAccent: "#06038D",
  shortDescription: "Featherweight match T-shirts, court shorts, women's sports skirts, and academy tracksuits.",
  heroDescription: "Craft high-mobility badminton apparel for singles, doubles, and club leagues. Customize sweat-wicking tops, shorts, and pleated court skirts in 3D.",
  modelConfig: badmintonModelConfig,
  templates: [
    {
      id: "badminton-shuttle-speed",
      name: "Shuttle Speed",
      patternId: "speedlines",
      sampleTeam: "HYDERABAD ACE",
      textColour: "#FFFFFF",
      colours: { body: "#06038D", secondary: "#FF671F", sidePanels: "#FFFFFF", trim: "#FF671F" }
    },
    {
      id: "badminton-feather-motion",
      name: "Feather Motion",
      patternId: "abstract",
      sampleTeam: "SMASH INDIA",
      textColour: "#FFFFFF",
      colours: { body: "#046A38", secondary: "#FFFFFF", sidePanels: "#FF671F", trim: "#FFFFFF" }
    },
    {
      id: "badminton-court-blue",
      name: "Court Blue",
      patternId: "diagonal",
      sampleTeam: "BENGALURU OPEN",
      textColour: "#FFFFFF",
      colours: { body: "#1D4ED8", secondary: "#0D1B2A", sidePanels: "#38BDF8", trim: "#FFFFFF" }
    },
    {
      id: "badminton-energy-green",
      name: "Energy Green",
      patternId: "geometric",
      sampleTeam: "COURT VIPERS",
      textColour: "#FFFFFF",
      colours: { body: "#046A38", secondary: "#0D1B2A", sidePanels: "#86EFAC", trim: "#FFFFFF" }
    },
    {
      id: "badminton-dynamic-gradient",
      name: "Dynamic Gradient",
      patternId: "gradient",
      sampleTeam: "PRAKASH CLUB",
      textColour: "#FFFFFF",
      colours: { body: "#FF671F", secondary: "#06038D", sidePanels: "#FFFFFF", trim: "#FFFFFF" }
    }
  ],
  products: [
    {
      id: "badminton-match-tee",
      backendProductId: 10,
      name: "AeroSmash Badminton T-Shirt",
      sport: "Badminton",
      sportSlug: "badminton",
      garmentType: "jersey",
      garmentLabel: "Match T-Shirt",
      price: 849,
      colour: "#06038D",
      secondary: "#FF671F",
      pattern: "speedlines",
      defaultFabric: "lightweight",
      collarOptions: ["vneck", "round", "polo"],
      sleeveOptions: ["half", "sleeveless"],
      fits: ["Athletic Fit", "Regular Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Ultra-breathable indoor court tee designed for unrestricted overhead smashes."
    },
    {
      id: "badminton-polo-jersey",
      backendProductId: 10,
      name: "Shuttle Grand Court Polo",
      sport: "Badminton",
      sportSlug: "badminton",
      garmentType: "polo",
      garmentLabel: "Court Polo Jersey",
      price: 949,
      colour: "#06038D",
      secondary: "#FF671F",
      pattern: "diagonal",
      defaultFabric: "lightweight",
      collarOptions: ["polo", "zip"],
      sleeveOptions: ["half"],
      fits: ["Athletic Fit", "Regular Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Club-level collared badminton polo with sculpted folded collar and moisture-wicking back."
    },
    {
      id: "badminton-court-shorts",
      backendProductId: 11,
      name: "FeatherLite Court Shorts",
      sport: "Badminton",
      sportSlug: "badminton",
      garmentType: "shorts",
      garmentLabel: "Badminton Shorts",
      price: 699,
      colour: "#0D1B2A",
      secondary: "#046A38",
      pattern: "solid",
      defaultFabric: "stretch",
      fits: ["Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Stretch-woven court shorts with deep shuttle pockets and contrast waistband."
    },
    {
      id: "badminton-sports-skirt",
      backendProductId: 11,
      name: "Pro Court Pleated Skirt",
      sport: "Badminton",
      sportSlug: "badminton",
      garmentType: "skirt",
      garmentLabel: "Women's Sports Skirt",
      price: 899,
      colour: "#FFFFFF",
      secondary: "#046A38",
      pattern: "tricolour",
      defaultFabric: "stretch",
      fits: ["Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL"],
      description: "A-line performance badminton skirt with customizable waistband trim and hem striping."
    },
    {
      id: "badminton-tracksuit",
      backendProductId: 12,
      name: "Premier League Warm-Up Tracksuit",
      sport: "Badminton",
      sportSlug: "badminton",
      garmentType: "tracksuit",
      garmentLabel: "Tracksuit",
      price: 1599,
      colour: "#0D1B2A",
      secondary: "#FF671F",
      pattern: "diagonal",
      defaultFabric: "polyester",
      fits: ["Regular Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Tournament walk-on tracksuit jacket with customizable back country or academy lettering."
    }
  ]
};

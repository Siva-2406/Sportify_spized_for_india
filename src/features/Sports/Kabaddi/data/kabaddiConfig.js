import { kabaddiModelConfig } from "../models/kabaddiModelConfig";

export const kabaddiConfig = {
  id: "kabaddi",
  slug: "kabaddi",
  name: "Kabaddi",
  categoryTag: "Contact Arena",
  bannerAccent: "#991B1B",
  shortDescription: "High-stretch sleeveless jerseys, reinforced shorts, and mat-ready team uniforms built for Indian Kabaddi.",
  heroDescription: "Customize fitted sleeveless Kabaddi jerseys, contrast armhole trims, lightning motion graphics, and matching raid shorts in 3D.",
  modelConfig: kabaddiModelConfig,
  templates: [
    {
      id: "kabaddi-warrior-red",
      name: "Warrior Red",
      patternId: "lightning",
      sampleTeam: "BHARAT RAIDERS",
      textColour: "#FFFFFF",
      colours: { body: "#DC2626", secondary: "#EAB308", sidePanels: "#0F172A", trim: "#FFFFFF" }
    },
    {
      id: "kabaddi-power-black",
      name: "Power Black",
      patternId: "geometric",
      sampleTeam: "TITANS VII",
      textColour: "#FFFFFF",
      colours: { body: "#0F172A", secondary: "#FF671F", sidePanels: "#FF671F", trim: "#FF671F" }
    },
    {
      id: "kabaddi-dynamic-blue",
      name: "Dynamic Blue",
      patternId: "diagonal",
      sampleTeam: "TAMIL THALAIVAS",
      textColour: "#FFFFFF",
      colours: { body: "#1D4ED8", secondary: "#FF671F", sidePanels: "#FFFFFF", trim: "#EAB308" }
    },
    {
      id: "kabaddi-lightning-gold",
      name: "Lightning Gold",
      patternId: "lightning",
      sampleTeam: "DECCAN BULLS",
      textColour: "#0F172A",
      colours: { body: "#EAB308", secondary: "#0F172A", sidePanels: "#DC2626", trim: "#0F172A" }
    },
    {
      id: "kabaddi-geometric-pro",
      name: "Geometric Pro",
      patternId: "tricolour",
      sampleTeam: "HARYANA STEEL",
      textColour: "#FFFFFF",
      colours: { body: "#046A38", secondary: "#FF671F", sidePanels: "#FFFFFF", trim: "#FFFFFF" }
    }
  ],
  products: [
    {
      id: "kabaddi-comp-jersey",
      backendProductId: 7,
      name: "Pro League Competition Jersey",
      sport: "Kabaddi",
      sportSlug: "kabaddi",
      garmentType: "jersey",
      garmentLabel: "Competition Jersey",
      price: 949,
      colour: "#DC2626",
      secondary: "#FF671F",
      pattern: "lightning",
      defaultFabric: "stretch",
      collarOptions: ["round", "vneck"],
      sleeveOptions: ["half"],
      fits: ["Compression Fit", "Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "High-tensile short-sleeve Kabaddi match jersey engineered for mat tackles."
    },
    {
      id: "kabaddi-sleeveless-jersey",
      backendProductId: 7,
      name: "Mat Warrior Sleeveless Jersey",
      sport: "Kabaddi",
      sportSlug: "kabaddi",
      garmentType: "singlet",
      garmentLabel: "Kabaddi Jersey",
      price: 899,
      colour: "#DC2626",
      secondary: "#FF671F",
      pattern: "lightning",
      defaultFabric: "stretch",
      collarOptions: ["round", "vneck"],
      sleeveOptions: ["sleeveless", "half"],
      fits: ["Compression Fit", "Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Reinforced sleeveless Kabaddi jersey with contrast neck and armhole trim."
    },
    {
      id: "kabaddi-shorts",
      backendProductId: 8,
      name: "Raider Pro Kabaddi Shorts",
      sport: "Kabaddi",
      sportSlug: "kabaddi",
      garmentType: "shorts",
      garmentLabel: "Kabaddi Shorts",
      price: 1099,
      colour: "#0F172A",
      secondary: "#FF671F",
      pattern: "diagonal",
      defaultFabric: "stretch",
      fits: ["Athletic Fit", "Mid-Thigh"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Flexible raid shorts with grip waistband and bold side panels."
    },
    {
      id: "kabaddi-training-tee",
      backendProductId: 9,
      name: "Arena Training T-Shirt",
      sport: "Kabaddi",
      sportSlug: "kabaddi",
      garmentType: "jersey",
      garmentLabel: "Training Wear",
      price: 1299,
      colour: "#046A38",
      secondary: "#FF671F",
      pattern: "geometric",
      defaultFabric: "polyester",
      collarOptions: ["round", "vneck"],
      sleeveOptions: ["half", "sleeveless"],
      fits: ["Athletic Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Durable mat training tee designed for squad drills and conditioning."
    },
    {
      id: "kabaddi-tracksuit",
      backendProductId: 9,
      name: "Pro Mat Team Tracksuit",
      sport: "Kabaddi",
      sportSlug: "kabaddi",
      garmentType: "tracksuit",
      garmentLabel: "Tracksuit",
      price: 1299,
      colour: "#0D1B2A",
      secondary: "#DC2626",
      pattern: "speedlines",
      defaultFabric: "polyester",
      fits: ["Regular Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Full-sleeve arena walkout jacket with academy badge and sponsor placement."
    }
  ]
};

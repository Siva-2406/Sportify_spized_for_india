import { boxingModelConfig } from "../models/boxingModelConfig";

export const boxingConfig = {
  id: "boxing",
  slug: "boxing",
  name: "Boxing",
  categoryTag: "Combat Ring",
  bannerAccent: "#991B1B",
  shortDescription: "Red & blue corner competition singlets, wide-waist boxing shorts, gym tees, and walkout tracksuits.",
  heroDescription: "Design ring-ready boxing singlets and wide-waist shorts for amateur bouts, academies, and state championships in live 3D.",
  modelConfig: boxingModelConfig,
  templates: [
    {
      id: "boxing-champion-red",
      name: "Champion Red",
      patternId: "stripes",
      sampleTeam: "BHIWANI CLUB",
      textColour: "#FFFFFF",
      colours: { body: "#DC2626", secondary: "#0F172A", sidePanels: "#FFFFFF", trim: "#EAB308" }
    },
    {
      id: "boxing-knockout-black",
      name: "Knockout Black",
      patternId: "geometric",
      sampleTeam: "RING WARRIORS",
      textColour: "#FFFFFF",
      colours: { body: "#111827", secondary: "#FF671F", sidePanels: "#EAB308", trim: "#FF671F" }
    },
    {
      id: "boxing-ring-gold",
      name: "Ring Gold",
      patternId: "diagonal",
      sampleTeam: "GOLD CORNER",
      textColour: "#0F172A",
      colours: { body: "#EAB308", secondary: "#0F172A", sidePanels: "#FFFFFF", trim: "#0F172A" }
    },
    {
      id: "boxing-power-blue",
      name: "Power Blue",
      patternId: "tricolour",
      sampleTeam: "BLUE CORNER",
      textColour: "#FFFFFF",
      colours: { body: "#1D4ED8", secondary: "#FF671F", sidePanels: "#046A38", trim: "#FFFFFF" }
    },
    {
      id: "boxing-lightning-pro",
      name: "Lightning Pro",
      patternId: "lightning",
      sampleTeam: "MANIPUR BOXING",
      textColour: "#FFFFFF",
      colours: { body: "#0D1B2A", secondary: "#FF671F", sidePanels: "#FFFFFF", trim: "#FF671F" }
    }
  ],
  products: [
    {
      id: "boxing-comp-singlet",
      backendProductId: 7,
      name: "Amateur Corner Boxing Singlet",
      sport: "Boxing",
      sportSlug: "boxing",
      garmentType: "singlet",
      garmentLabel: "Competition Singlet",
      price: 799,
      colour: "#DC2626",
      secondary: "#FFFFFF",
      pattern: "lightning",
      defaultFabric: "mesh",
      collarOptions: ["round", "vneck"],
      sleeveOptions: ["sleeveless"],
      fits: ["Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Sleeveless bout singlet in red or blue corner palettes with breathable side panels."
    },
    {
      id: "boxing-ring-shorts",
      backendProductId: 8,
      name: "Wide-Waist Pro Boxing Shorts",
      sport: "Boxing",
      sportSlug: "boxing",
      garmentType: "shorts",
      garmentLabel: "Boxing Shorts",
      price: 899,
      colour: "#111827",
      secondary: "#EAB308",
      pattern: "stripes",
      defaultFabric: "lightweight",
      fits: ["Ring Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "High-mobility boxing trunks featuring wide elastic waistband and custom side stripe zones."
    },
    {
      id: "boxing-gym-tee",
      backendProductId: 8,
      name: "Sparring Camp Training Tee",
      sport: "Boxing",
      sportSlug: "boxing",
      garmentType: "jersey",
      garmentLabel: "Training T-Shirt",
      price: 699,
      colour: "#0D1B2A",
      secondary: "#FF671F",
      pattern: "geometric",
      defaultFabric: "cotton",
      collarOptions: ["round"],
      sleeveOptions: ["half"],
      fits: ["Regular Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Durable academy training T-shirt built for heavy bag sessions and conditioning."
    },
    {
      id: "boxing-tracksuit",
      backendProductId: 9,
      name: "Walkout Corner Tracksuit",
      sport: "Boxing",
      sportSlug: "boxing",
      garmentType: "tracksuit",
      garmentLabel: "Tracksuit",
      price: 1599,
      colour: "#111827",
      secondary: "#DC2626",
      pattern: "tricolour",
      defaultFabric: "polyester",
      fits: ["Regular Fit"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      description: "Ring-entry warm-up tracksuit top with bold back fighter name and academy crest."
    },
    {
      id: "boxing-comp-vest",
      backendProductId: 7,
      name: "Elite Corner Competition Vest",
      sport: "Boxing",
      sportSlug: "boxing",
      garmentType: "singlet",
      garmentLabel: "Competition Vest",
      price: 849,
      colour: "#1D4ED8",
      secondary: "#FFFFFF",
      pattern: "diagonal",
      defaultFabric: "microfiber",
      collarOptions: ["round", "vneck"],
      sleeveOptions: ["sleeveless"],
      fits: ["Athletic Fit"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      description: "Blue/Red corner lightweight bout vest with racer shoulder straps and sweat-wicking mesh back."
    }
  ]
};

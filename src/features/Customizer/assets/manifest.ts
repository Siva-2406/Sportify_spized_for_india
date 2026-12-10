import type {
  CustomerCategoryId,
  GarmentArchetype,
  LogoPlacementSlot,
  MaterialRegionId,
  SportAssetManifest,
  SportId
} from "../types/garment.types";

const TOP_REGIONS: MaterialRegionId[] = [
  "body",
  "back",
  "leftSleeve",
  "rightSleeve",
  "collar",
  "cuffs",
  "sidePanels",
  "shoulders",
  "secondary",
  "trim"
];

const SLEEVELESS_REGIONS: MaterialRegionId[] = [
  "body",
  "back",
  "collar",
  "sidePanels",
  "shoulders",
  "secondary",
  "trim"
];

const BOTTOMS_REGIONS: MaterialRegionId[] = [
  "body",
  "waistband",
  "sidePanels",
  "secondary",
  "trim"
];

const SWIM_REGIONS: MaterialRegionId[] = [
  "body",
  "back",
  "collar",
  "sidePanels",
  "secondary",
  "trim"
];

const TOP_UV_SLOTS: LogoPlacementSlot[] = [
  "front",
  "back",
  "leftSleeve",
  "rightSleeve"
];

const SLEEVELESS_UV_SLOTS: LogoPlacementSlot[] = ["front", "back"];
const BOTTOMS_UV_SLOTS: LogoPlacementSlot[] = ["thighRight", "thighLeft", "front"];

const POLO_REGIONS: MaterialRegionId[] = [
  "body",
  "back",
  "leftSleeve",
  "rightSleeve",
  "collar",
  "cuffs",
  "placket",
  "buttons",
  "pocket",
  "secondary",
  "trim"
];

const VERIFIED_POLO_GLB_PATH = "/models/t-shirt_polo_lengan_pendek.glb";

function buildGarmentEntry(
  sportId: SportId,
  garmentId: string,
  garmentLabel: string,
  archetype: GarmentArchetype
) {
  const isBottoms = ["shorts", "trousers", "skirt", "jammers"].includes(archetype);
  const isSleeveless = archetype === "singlet";
  const isSwim = archetype === "swimsuit";
  const isDress = archetype === "dress";
  const isPolo = archetype === "polo";

  const materialRegions = isBottoms
    ? BOTTOMS_REGIONS
    : isSwim || isDress
      ? [...SWIM_REGIONS, "waistband" as MaterialRegionId]
      : isSleeveless
        ? SLEEVELESS_REGIONS
        : isPolo
          ? POLO_REGIONS
          : TOP_REGIONS;

  const uvPlacements = isBottoms
    ? BOTTOMS_UV_SLOTS
    : isSleeveless || isSwim || isDress
      ? SLEEVELESS_UV_SLOTS
      : TOP_UV_SLOTS;

  const meshNodes = isBottoms
    ? ["Pelvis_Main", "Waistband", "Leg_Left", "Leg_Right", "Side_Panels", "Hem_Trim"]
    : isSwim
      ? ["Swim_Torso", "Racerback_Straps", "Leg_Cut_Trim", "Side_Streamline", "Swim_Cap"]
      : isDress
        ? ["Dress_Bodice_Front", "Dress_Bodice_Back", "Pleated_Skirt", "Waist_Belt", "Armhole_Binding", "Hem_Band"]
        : isSleeveless
          ? ["Torso_Front", "Torso_Back", "Armhole_Binding", "Collar_Rib", "Side_Panels", "Waist_Hem"]
          : isPolo
            ? [
                "Front_FRONT_2234",
                "Back_FRONT_2239",
                "Collar_FRONT_2229",
                "Upper_Left_FRONT_2219",
                "Upper_Right_FRONT_2209",
                "Lower_Left_FRONT_2224",
                "Lower_Right_FRONT_2214",
                "Button_FRONT_2249",
                "PT_FABRIC_FRONT_2281",
                "Material115145",
                "Pocket_FRONT_2244"
              ]
            : ["Torso_Front", "Torso_Back", "Sleeve_Left", "Sleeve_Right", "Collar_Main", "Cuffs", "Side_Panels", "Waist_Hem"];

  const availableCategories: CustomerCategoryId[] =
    archetype === "skirt" || archetype === "dress"
      ? ["women", "kids"]
      : ["men", "women", "kids"];

  return {
    garmentId,
    garmentLabel,
    archetype,
    availableCategories,
    expectedGlbPath: isPolo ? VERIFIED_POLO_GLB_PATH : `/models/sports/${sportId}/${garmentId}.glb`,
    categoryGlbPaths: isPolo
      ? {
          men: VERIFIED_POLO_GLB_PATH,
          women: VERIFIED_POLO_GLB_PATH,
          kids: VERIFIED_POLO_GLB_PATH
        }
      : {
          men: `/models/sports/${sportId}/men/${garmentId}.glb`,
          women: `/models/sports/${sportId}/women/${garmentId}.glb`,
          kids: `/models/sports/${sportId}/kids/${garmentId}.glb`
        },
    status: isPolo ? ("glb-verified" as const) : ("parametric-prototype" as const),
    meshNodes,
    materialRegions,
    uvPlacements
  };
}

export const GARMENT_ASSET_MANIFEST: Record<SportId, SportAssetManifest> = {
  cricket: {
    sportId: "cricket",
    sportName: "Cricket",
    requiredGarments: [
      "Short-sleeve jersey",
      "Long-sleeve jersey",
      "Trousers",
      "Training T-shirt",
      "Team tracksuit"
    ],
    garments: [
      buildGarmentEntry("cricket", "cricket-match-jersey", "Short-Sleeve Match Jersey", "jersey"),
      buildGarmentEntry("cricket", "cricket-long-sleeve-jersey", "Long-Sleeve Match Jersey", "jersey"),
      buildGarmentEntry("cricket", "cricket-trousers", "Cricket Match Trousers", "trousers"),
      buildGarmentEntry("cricket", "cricket-training-tee", "Training T-Shirt", "jersey"),
      buildGarmentEntry("cricket", "cricket-tracksuit", "Team Tracksuit", "tracksuit"),
      buildGarmentEntry("cricket", "cricket-polo-jersey", "Cricket Polo Jersey", "polo"),
      buildGarmentEntry("cricket", "cricket-shorts", "Cricket Shorts", "shorts"),
      buildGarmentEntry("cricket", "cricket-training-vest", "Sleeveless Training Vest", "singlet")
    ]
  },
  kabaddi: {
    sportId: "kabaddi",
    sportName: "Kabaddi",
    requiredGarments: [
      "Competition jersey",
      "Sleeveless vest",
      "Kabaddi shorts",
      "Training T-shirt"
    ],
    garments: [
      buildGarmentEntry("kabaddi", "kabaddi-comp-jersey", "Competition Jersey", "jersey"),
      buildGarmentEntry("kabaddi", "kabaddi-sleeveless-jersey", "Sleeveless Vest", "singlet"),
      buildGarmentEntry("kabaddi", "kabaddi-shorts", "Kabaddi Shorts", "shorts"),
      buildGarmentEntry("kabaddi", "kabaddi-training-tee", "Training T-Shirt", "jersey"),
      buildGarmentEntry("kabaddi", "kabaddi-tracksuit", "Team Tracksuit", "tracksuit"),
      buildGarmentEntry("kabaddi", "kabaddi-match-vest", "Mat Match Vest", "singlet")
    ]
  },
  "kho-kho": {
    sportId: "kho-kho",
    sportName: "Kho-Kho",
    requiredGarments: [
      "Competition jersey",
      "Kho-Kho shorts",
      "Team training T-shirt"
    ],
    garments: [
      buildGarmentEntry("kho-kho", "khokho-match-jersey", "Competition Jersey", "jersey"),
      buildGarmentEntry("kho-kho", "khokho-sprint-shorts", "Kho-Kho Shorts", "shorts"),
      buildGarmentEntry("kho-kho", "khokho-training-tee", "Team Training T-Shirt", "jersey"),
      buildGarmentEntry("kho-kho", "khokho-tracksuit", "Team Tracksuit", "tracksuit"),
      buildGarmentEntry("kho-kho", "khokho-tshirt", "Kho-Kho T-Shirt", "jersey")
    ]
  },
  badminton: {
    sportId: "badminton",
    sportName: "Badminton",
    requiredGarments: [
      "Sports T-shirt",
      "Polo jersey",
      "Badminton shorts",
      "Women's athletic sportswear"
    ],
    garments: [
      buildGarmentEntry("badminton", "badminton-match-tee", "Sports T-Shirt", "jersey"),
      buildGarmentEntry("badminton", "badminton-polo-jersey", "Court Polo Jersey", "polo"),
      buildGarmentEntry("badminton", "badminton-court-shorts", "Badminton Shorts", "shorts"),
      buildGarmentEntry("badminton", "badminton-sports-skirt", "Women's Pleated Skirt", "skirt"),
      buildGarmentEntry("badminton", "badminton-tracksuit", "Warm-Up Tracksuit", "tracksuit"),
      buildGarmentEntry("badminton", "badminton-round-jersey", "Round-Neck Jersey", "jersey")
    ]
  },
  football: {
    sportId: "football",
    sportName: "Football",
    requiredGarments: [
      "Short-sleeve jersey",
      "Long-sleeve jersey",
      "Football shorts",
      "Goalkeeper jersey",
      "Training jersey"
    ],
    garments: [
      buildGarmentEntry("football", "football-home-jersey", "Short-Sleeve Jersey", "jersey"),
      buildGarmentEntry("football", "football-long-sleeve-jersey", "Long-Sleeve Jersey", "jersey"),
      buildGarmentEntry("football", "football-shorts", "Football Shorts", "shorts"),
      buildGarmentEntry("football", "football-gk-jersey", "Goalkeeper Jersey", "jersey"),
      buildGarmentEntry("football", "football-training-jersey", "Training Jersey", "jersey"),
      buildGarmentEntry("football", "football-tracksuit", "Club Tracksuit", "tracksuit"),
      buildGarmentEntry("football", "football-away-jersey", "Away Jersey", "jersey"),
      buildGarmentEntry("football", "football-third-jersey", "Third Kit Jersey", "jersey")
    ]
  },
  archery: {
    sportId: "archery",
    sportName: "Archery",
    requiredGarments: ["Team polo", "Competition T-shirt", "Athletic trousers"],
    garments: [
      buildGarmentEntry("archery", "archery-comp-polo", "Team Polo", "polo"),
      buildGarmentEntry("archery", "archery-comp-tee", "Competition T-Shirt", "jersey"),
      buildGarmentEntry("archery", "archery-training-trousers", "Athletic Trousers", "trousers"),
      buildGarmentEntry("archery", "archery-tracksuit", "Squad Tracksuit", "tracksuit"),
      buildGarmentEntry("archery", "archery-performance-shirt", "Performance Shirt", "jersey")
    ]
  },
  boxing: {
    sportId: "boxing",
    sportName: "Boxing",
    requiredGarments: [
      "Competition singlet",
      "Wide-waist boxing shorts",
      "Training T-shirt",
      "Boxing tracksuit"
    ],
    garments: [
      buildGarmentEntry("boxing", "boxing-comp-singlet", "Competition Singlet", "singlet"),
      buildGarmentEntry("boxing", "boxing-ring-shorts", "Wide-Waist Boxing Shorts", "shorts"),
      buildGarmentEntry("boxing", "boxing-gym-tee", "Training T-Shirt", "jersey"),
      buildGarmentEntry("boxing", "boxing-tracksuit", "Boxing Tracksuit", "tracksuit"),
      buildGarmentEntry("boxing", "boxing-comp-vest", "Competition Vest", "singlet")
    ]
  },
  athletics: {
    sportId: "athletics",
    sportName: "Athletics",
    requiredGarments: [
      "Running singlet",
      "Running T-shirt",
      "Running shorts",
      "Athletic tracksuit",
      "Competition vest"
    ],
    garments: [
      buildGarmentEntry("athletics", "athletics-running-singlet", "Running Singlet", "singlet"),
      buildGarmentEntry("athletics", "athletics-competition-vest", "Competition Vest", "singlet"),
      buildGarmentEntry("athletics", "athletics-running-tee", "Running T-Shirt", "jersey"),
      buildGarmentEntry("athletics", "athletics-split-shorts", "Running Shorts", "shorts"),
      buildGarmentEntry("athletics", "athletics-track-pants", "Track Pants", "trousers"),
      buildGarmentEntry("athletics", "athletics-tracksuit", "Athletic Tracksuit", "tracksuit")
    ]
  },
  hockey: {
    sportId: "hockey",
    sportName: "Hockey",
    requiredGarments: [
      "Field hockey jersey",
      "Hockey shorts",
      "Training T-shirt",
      "Team tracksuit"
    ],
    garments: [
      buildGarmentEntry("hockey", "hockey-match-jersey", "Field Hockey Jersey", "jersey"),
      buildGarmentEntry("hockey", "hockey-turf-shorts", "Hockey Shorts", "shorts"),
      buildGarmentEntry("hockey", "hockey-training-tee", "Training T-Shirt", "jersey"),
      buildGarmentEntry("hockey", "hockey-gk-jersey", "Goalkeeper Smock", "jersey"),
      buildGarmentEntry("hockey", "hockey-tracksuit", "Team Tracksuit", "tracksuit"),
      buildGarmentEntry("hockey", "hockey-polo", "Hockey Polo", "polo")
    ]
  },
  volleyball: {
    sportId: "volleyball",
    sportName: "Volleyball",
    requiredGarments: [
      "Volleyball jersey",
      "Sleeveless jersey",
      "Volleyball shorts",
      "Libero jersey"
    ],
    garments: [
      buildGarmentEntry("volleyball", "volleyball-match-jersey", "Volleyball Jersey", "jersey"),
      buildGarmentEntry("volleyball", "volleyball-sleeveless-jersey", "Sleeveless Jersey", "singlet"),
      buildGarmentEntry("volleyball", "volleyball-shorts", "Volleyball Shorts", "shorts"),
      buildGarmentEntry("volleyball", "volleyball-libero-jersey", "Libero Contrast Jersey", "jersey"),
      buildGarmentEntry("volleyball", "volleyball-tracksuit", "Warm-Up Tracksuit", "tracksuit"),
      buildGarmentEntry("volleyball", "volleyball-training-tee", "Training T-Shirt", "jersey")
    ]
  },
  chess: {
    sportId: "chess",
    sportName: "Chess",
    requiredGarments: ["Team polo", "Competition T-shirt", "Team jacket", "Club sweatshirt"],
    garments: [
      buildGarmentEntry("chess", "chess-club-polo", "Team Polo", "polo"),
      buildGarmentEntry("chess", "chess-club-tee", "Competition T-Shirt", "jersey"),
      buildGarmentEntry("chess", "chess-tournament-jersey", "Tournament Shirt", "jersey"),
      buildGarmentEntry("chess", "chess-club-jacket", "Team Jacket", "tracksuit"),
      buildGarmentEntry("chess", "chess-sweatshirt", "Club Sweatshirt", "tracksuit")
    ]
  },
  swimming: {
    sportId: "swimming",
    sportName: "Swimming",
    requiredGarments: [
      "Competitive one-piece swimsuit",
      "Swimming jammer",
      "Training T-shirt",
      "Team tracksuit"
    ],
    garments: [
      buildGarmentEntry("swimming", "swimming-womens-swimsuit", "Competitive One-Piece Swimsuit", "swimsuit"),
      buildGarmentEntry("swimming", "swimming-mens-jammers", "Competition Swim Jammers", "jammers"),
      buildGarmentEntry("swimming", "swimming-training-tee", "Poolside Training T-Shirt", "jersey"),
      buildGarmentEntry("swimming", "swimming-deck-tracksuit", "Team Tracksuit", "tracksuit"),
      buildGarmentEntry("swimming", "swimming-competitive-swimsuit", "Competitive Race Swimsuit", "swimsuit")
    ]
  },
  basketball: {
    sportId: "basketball",
    sportName: "Basketball",
    requiredGarments: [
      "Sleeveless jersey",
      "Basketball shorts",
      "Reversible jersey",
      "Training T-shirt"
    ],
    garments: [
      buildGarmentEntry("basketball", "basketball-sleeveless-jersey", "Sleeveless Jersey", "singlet"),
      buildGarmentEntry("basketball", "basketball-court-shorts", "Basketball Shorts", "shorts"),
      buildGarmentEntry("basketball", "basketball-reversible-jersey", "Reversible Jersey", "singlet"),
      buildGarmentEntry("basketball", "basketball-warmup-tee", "Training T-Shirt", "jersey")
    ]
  },
  handball: {
    sportId: "handball",
    sportName: "Handball",
    requiredGarments: [
      "Handball jersey",
      "Handball shorts",
      "Goalkeeper jersey",
      "Training T-shirt"
    ],
    garments: [
      buildGarmentEntry("handball", "handball-match-jersey", "Handball Jersey", "jersey"),
      buildGarmentEntry("handball", "handball-shorts", "Handball Shorts", "shorts"),
      buildGarmentEntry("handball", "handball-gk-jersey", "Goalkeeper Jersey", "jersey"),
      buildGarmentEntry("handball", "handball-training-tee", "Training T-Shirt", "jersey"),
      buildGarmentEntry("handball", "handball-tracksuit", "Squad Tracksuit", "tracksuit")
    ]
  },
  tennis: {
    sportId: "tennis",
    sportName: "Tennis",
    requiredGarments: [
      "Tennis polo",
      "Sports T-shirt",
      "Pleated tennis skirt",
      "Tennis dress",
      "Tennis shorts",
      "Tennis tracksuit"
    ],
    garments: [
      buildGarmentEntry("tennis", "tennis-club-polo", "Tennis Polo", "polo"),
      buildGarmentEntry("tennis", "tennis-match-tee", "Sports T-Shirt", "jersey"),
      buildGarmentEntry("tennis", "tennis-pleated-skirt", "Pleated Tennis Skirt", "skirt"),
      buildGarmentEntry("tennis", "tennis-court-shorts", "Tennis Shorts", "shorts"),
      buildGarmentEntry("tennis", "tennis-tracksuit", "Tennis Tracksuit", "tracksuit"),
      buildGarmentEntry("tennis", "tennis-court-dress", "Center Court Tennis Dress", "dress")
    ]
  }
};

export const ALL_MANIFEST_SPORTS = Object.values(GARMENT_ASSET_MANIFEST);

export function getGarmentManifestDescriptor(sportSlug?: string, productId?: string) {
  const sport = sportSlug ? GARMENT_ASSET_MANIFEST[sportSlug as SportId] : undefined;
  if (!sport) return null;
  if (!productId) return sport.garments[0] || null;
  return sport.garments.find((g) => g.garmentId === productId) || sport.garments[0] || null;
}

export function getGarmentGlbPath(
  sportSlug?: string,
  productId?: string,
  customerCategory: CustomerCategoryId = "men"
): string | null {
  const descriptor = getGarmentManifestDescriptor(sportSlug, productId);
  if (!descriptor) return null;
  return descriptor.categoryGlbPaths?.[customerCategory] || descriptor.expectedGlbPath;
}

export const COLOR_THEME_STORAGE_KEY = "disek-color-theme";
export const APPEARANCE_STORAGE_KEY = "sportify-india-theme";

export const WEBSITE_THEMES = [
  {
    id: "solar-performance",
    name: "Solar Performance",
    shortLabel: "White × Yellow × Navy",
    tagline: "DESIGN YOUR GAME.",
    subtitle: "Customize your sportswear.",
    cta: "EXPLORE SPORTS",
    description: "Modern, energetic, clean, and sharp — the signature DISEK default experience.",
    light: {
      bg: "#FFFFFF",
      surface: "#F2F4F7",
      primary: "#101D35",
      accent: "#FFD629",
      accentInk: "#101D35",
      textSecondary: "#586477",
      border: "#E1E5EB"
    },
    dark: {
      bg: "#0C1424",
      surface: "#17243A",
      primary: "#FFFFFF",
      accent: "#FFD629",
      accentInk: "#101D35",
      textSecondary: "#C8D4E6",
      border: "#2F4058"
    },
    swatches: ["#FFFFFF", "#FFD629", "#101D35"]
  },
  {
    id: "royal-sport",
    name: "Royal Sport",
    shortLabel: "Royal Blue × Orange × Titanium",
    tagline: "OWN YOUR GAME.",
    subtitle: "Built for every Indian sport.",
    cta: "START DESIGNING",
    description: "Bold royal blue leadership paired with energetic orange highlights and titanium surfaces.",
    light: {
      bg: "#F7F9FC",
      surface: "#E9EFF9",
      primary: "#174EA6",
      accent: "#FF8A24",
      accentInk: "#101D35",
      textSecondary: "#59677D",
      border: "#DCE4F0"
    },
    dark: {
      bg: "#0B1530",
      surface: "#14274A",
      primary: "#FFFFFF",
      accent: "#FF8A24",
      accentInk: "#101D35",
      textSecondary: "#D0DDF2",
      border: "#2E4670"
    },
    swatches: ["#174EA6", "#FF8A24", "#E9EFF9"]
  },
  {
    id: "carbon-velocity",
    name: "Carbon Velocity",
    shortLabel: "Ice White × Neon Green × Graphite",
    tagline: "BUILT TO PERFORM.",
    subtitle: "Create your team identity.",
    cta: "CUSTOMIZE NOW",
    description: "Futuristic sports-tech precision with electric lime accents and deep graphite surfaces.",
    light: {
      bg: "#FFFFFF",
      surface: "#F0F3F2",
      primary: "#151C24",
      accent: "#C5F542",
      accentInk: "#151C24",
      textSecondary: "#56616A",
      border: "#E1E7E5"
    },
    dark: {
      bg: "#101418",
      surface: "#1B2429",
      primary: "#FFFFFF",
      accent: "#C5F542",
      accentInk: "#101418",
      textSecondary: "#C8D3D6",
      border: "#36434A"
    },
    swatches: ["#151C24", "#C5F542", "#F0F3F2"]
  },
  {
    id: "indian-tricolour",
    name: "Indian Tricolour",
    shortLabel: "Saffron × White × India Green",
    tagline: "PRIDE OF INDIA.",
    subtitle: "Engineered for Indian champions.",
    cta: "EXPLORE KITS",
    description: "Classic Indian sporting pride featuring saffron, crisp white, India green, and Ashoka navy.",
    light: {
      bg: "#FFFFFF",
      surface: "#F8FAFC",
      primary: "#06038D",
      accent: "#FF671F",
      accentInk: "#FFFFFF",
      textSecondary: "#475569",
      border: "#E2E8F0"
    },
    dark: {
      bg: "#090F1D",
      surface: "#131D33",
      primary: "#FFFFFF",
      accent: "#FF671F",
      accentInk: "#FFFFFF",
      textSecondary: "#CBD6EA",
      border: "#2C3E62"
    },
    swatches: ["#FF671F", "#FFFFFF", "#046A38"]
  }
];

export const VALID_COLOR_THEME_IDS = WEBSITE_THEMES.map((t) => t.id);

export function normalizeColorTheme(raw) {
  const clean = String(raw || "").trim().toLowerCase();
  return VALID_COLOR_THEME_IDS.includes(clean) ? clean : "solar-performance";
}

export function getThemeDefinition(id) {
  const norm = normalizeColorTheme(id);
  return WEBSITE_THEMES.find((t) => t.id === norm) || WEBSITE_THEMES[0];
}

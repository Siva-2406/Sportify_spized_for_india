import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en/translation.json";
import ta from "./locales/ta/translation.json";
import hi from "./locales/hi/translation.json";
import bn from "./locales/bn/translation.json";
import mr from "./locales/mr/translation.json";
import te from "./locales/te/translation.json";

export const LANGUAGE_STORAGE_KEY = "sportify-india-lang";

export const SUPPORTED_LANGUAGES = [
  { code: "en", englishName: "English", nativeName: "English", shortCode: "EN" },
  { code: "ta", englishName: "Tamil", nativeName: "தமிழ்", shortCode: "தமிழ்" },
  { code: "hi", englishName: "Hindi", nativeName: "हिन्दी", shortCode: "हिन्दी" },
  { code: "bn", englishName: "Bengali", nativeName: "বাংলা", shortCode: "বাংলা" },
  { code: "mr", englishName: "Marathi", nativeName: "मराठी", shortCode: "मराठी" },
  { code: "te", englishName: "Telugu", nativeName: "తెలుగు", shortCode: "తెలుగు" }
];

export const SUPPORTED_LANG_CODES = SUPPORTED_LANGUAGES.map((l) => l.code);

export function normalizeLanguageCode(raw) {
  if (!raw || typeof raw !== "string") return "en";
  const base = raw.trim().toLowerCase().split("-")[0];
  return SUPPORTED_LANG_CODES.includes(base) ? base : "en";
}

function getInitialLanguage() {
  if (typeof window === "undefined") return "en";
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved) return normalizeLanguageCode(saved);
  } catch {
    // Ignore storage issues
  }
  return "en";
}

function applyHtmlLang(lng) {
  if (typeof document !== "undefined") {
    document.documentElement.lang = normalizeLanguageCode(lng);
  }
}

const initialLanguage = getInitialLanguage();

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ta: { translation: ta },
    hi: { translation: hi },
    bn: { translation: bn },
    mr: { translation: mr },
    te: { translation: te }
  },
  lng: initialLanguage,
  fallbackLng: "en",
  interpolation: {
    escapeValue: false
  },
  react: {
    useSuspense: false
  }
});

applyHtmlLang(initialLanguage);

i18n.on("languageChanged", (lng) => {
  const clean = normalizeLanguageCode(lng);
  applyHtmlLang(clean);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, clean);
    } catch {
      // Ignore storage issues
    }
  }
});

export default i18n;

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  THEME_STORAGE_KEY,
  nextThemeMode,
  normalizeThemeMode,
  resolveTheme
} from "./themeLogic";
import {
  COLOR_THEME_STORAGE_KEY,
  getThemeDefinition,
  normalizeColorTheme
} from "./themeConfig";
import { customerApi } from "../services/customerApi";

const ThemeContext = createContext(null);

function readInitialMode() {
  try {
    return normalizeThemeMode(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "light";
  }
}

function readInitialColorTheme() {
  try {
    return normalizeColorTheme(localStorage.getItem(COLOR_THEME_STORAGE_KEY));
  } catch {
    return "solar-performance";
  }
}

function getSystemDark() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function ThemeProvider({ children }) {
  const [themeMode, setThemeModeState] = useState(readInitialMode);
  const [colorTheme, setColorThemeState] = useState(readInitialColorTheme);
  const [systemDark, setSystemDark] = useState(getSystemDark);
  const [saveState, setSaveState] = useState("idle"); // idle | saving | saved | local-only

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (event) => setSystemDark(event.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  // Cross-tab synchronization
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const onStorage = (e) => {
      if (e.key === THEME_STORAGE_KEY && e.newValue) {
        setThemeModeState(normalizeThemeMode(e.newValue));
      }
      if (e.key === COLOR_THEME_STORAGE_KEY && e.newValue) {
        setColorThemeState(normalizeColorTheme(e.newValue));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const resolvedTheme = useMemo(
    () => resolveTheme(themeMode, systemDark),
    [themeMode, systemDark]
  );

  const activeThemeMeta = useMemo(() => getThemeDefinition(colorTheme), [colorTheme]);

  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.dataset.theme = resolvedTheme;
    root.dataset.colorTheme = colorTheme;
  }, [resolvedTheme, colorTheme]);

  const persistLocal = (nextColor, nextMode) => {
    try {
      localStorage.setItem(COLOR_THEME_STORAGE_KEY, nextColor);
      localStorage.setItem(THEME_STORAGE_KEY, nextMode);
    } catch {
      // ignore storage errors
    }
  };

  const applyThemeLocal = useCallback((nextColor, nextMode) => {
    const validColor = normalizeColorTheme(nextColor);
    const validMode = normalizeThemeMode(nextMode);
    setColorThemeState(validColor);
    setThemeModeState(validMode);
    persistLocal(validColor, validMode);
    return { selectedTheme: validColor, appearanceMode: validMode };
  }, []);

  const setThemeMode = useCallback((mode) => {
    const valid = normalizeThemeMode(mode);
    setThemeModeState(valid);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, valid);
    } catch {
      // ignore storage failure
    }
  }, []);

  const setColorTheme = useCallback((themeId) => {
    const valid = normalizeColorTheme(themeId);
    setColorThemeState(valid);
    try {
      localStorage.setItem(COLOR_THEME_STORAGE_KEY, valid);
    } catch {
      // ignore storage failure
    }
  }, []);

  const saveAccountTheme = useCallback(
    async ({ selectedTheme, appearanceMode, persistRemote = true }) => {
      const next = applyThemeLocal(selectedTheme ?? colorTheme, appearanceMode ?? themeMode);
      if (!persistRemote) {
        setSaveState("local-only");
        return { savedToAccount: false, ...next };
      }
      setSaveState("saving");
      try {
        await customerApi.saveThemePreference(next);
        setSaveState("saved");
        return { savedToAccount: true, ...next };
      } catch {
        setSaveState("local-only");
        return { savedToAccount: false, ...next };
      }
    },
    [applyThemeLocal, colorTheme, themeMode]
  );

  const cycleTheme = useCallback(() => {
    setThemeMode(nextThemeMode(themeMode));
  }, [themeMode, setThemeMode]);

  return (
    <ThemeContext.Provider
      value={{
        themeMode,
        colorTheme,
        activeThemeMeta,
        resolvedTheme,
        isDark: resolvedTheme === "dark",
        saveState,
        setThemeMode,
        setColorTheme,
        applyThemeLocal,
        saveAccountTheme,
        cycleTheme
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}

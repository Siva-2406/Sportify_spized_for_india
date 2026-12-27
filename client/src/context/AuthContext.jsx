import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { googleLogout } from "@react-oauth/google";
import { authApi, orderApi } from "../services";
import { soundManager } from "../services/sound/SoundManager";
import { useTheme } from "./ThemeContext";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const { applyThemeLocal } = useTheme();

  const syncUserTheme = useCallback(
    (u) => {
      if (u?.selectedTheme && u?.appearanceMode) {
        applyThemeLocal(u.selectedTheme, u.appearanceMode);
      }
    },
    [applyThemeLocal]
  );

  useEffect(() => {
    const controller = new AbortController();

    authApi
      .getSession(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          const u = data?.user ?? null;
          setUser(u);
          syncUserTheme(u);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setUser(null);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setAuthLoading(false);
        }
      });

    return () => controller.abort();
  }, [syncUserTheme]);

  const refreshOrders = useCallback(async (signal) => {
    setOrdersLoading(true);
    try {
      const data = await orderApi.getMyOrders(signal);
      setOrders(data?.orders ?? []);
    } catch (err) {
      if (err.name !== "AbortError") {
        setOrders([]);
      }
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }

    const controller = new AbortController();
    refreshOrders(controller.signal);
    return () => controller.abort();
  }, [user, refreshOrders]);

  const login = useCallback(async (credentials) => {
    const data = await authApi.login(credentials);
    setUser(data.user);
    syncUserTheme(data.user);
    return data.user;
  }, [syncUserTheme]);
  const loginWithGoogle = useCallback(async (credential) => {
    const data = await authApi.googleSignIn({ credential });
    setUser(data.user);
    syncUserTheme(data.user);
    return data.user;
  }, [syncUserTheme]);
  const loginAdminWithGoogle = useCallback(async (credential) => {
    const data = await authApi.adminGoogleSignIn({ credential });
    setUser(data.user);
    syncUserTheme(data.user);
    return data.user;
  }, [syncUserTheme]);

  const register = useCallback(async (details) => {
    const data = await authApi.register(details);
    setUser(data.user);
    syncUserTheme(data.user);
    return data.user;
  }, [syncUserTheme]);

  const logout = useCallback(async () => {
    try {
      googleLogout();
    } catch {
      // Ignore if Google script wasn't loaded (e.g. VITE_GOOGLE_CLIENT_ID missing)
    }
    await authApi.logout();
    soundManager.play("logout");
    applyThemeLocal("solar-performance", "light");
    setUser(null);
    setOrders([]);
  }, [applyThemeLocal]);

  const prependOrder = useCallback((order) => {
    setOrders((prev) => [order, ...prev]);
  }, []);

  const updateUser = useCallback((nextUser) => {
    setUser((prev) => (prev ? { ...prev, ...nextUser } : nextUser));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        orders,
        ordersLoading,
        login,
        loginWithGoogle,
        loginAdminWithGoogle,
        register,
        logout,
        refreshOrders,
        prependOrder,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

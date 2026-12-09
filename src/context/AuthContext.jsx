import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authApi, orderApi } from "../services";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    authApi
      .getSession(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setUser(data?.user ?? null);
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
  }, []);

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
    return data.user;
  }, []);

  const loginWithGoogle = useCallback(async (credential) => {
    const data = await authApi.googleSignIn({ credential });
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (details) => {
    const data = await authApi.register(details);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
    setOrders([]);
  }, []);

  const prependOrder = useCallback((order) => {
    setOrders((prev) => [order, ...prev]);
  }, []);

  const upsertOrder = useCallback((updatedOrder) => {
    if (!updatedOrder?.orderId) return;
    setOrders((prev) => {
      const exists = prev.some((o) => o.orderId === updatedOrder.orderId);
      if (!exists) return [updatedOrder, ...prev];
      return prev.map((o) =>
        o.orderId === updatedOrder.orderId ? { ...o, ...updatedOrder } : o
      );
    });
  }, []);

  const updatePreferredLanguage = useCallback(async (language) => {
    const data = await authApi.updateLanguage(language);
    if (data?.user) {
      setUser(data.user);
    }
    return data?.user || null;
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
        register,
        logout,
        refreshOrders,
        prependOrder,
        upsertOrder,
        updatePreferredLanguage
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

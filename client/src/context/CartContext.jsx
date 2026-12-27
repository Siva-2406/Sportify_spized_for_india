import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { storageService } from "../services";
import { calculateShipping } from "../utils/formatters";
import { useAuth } from "./AuthContext";
import { useCatalogue } from "./CatalogueContext";
import { repriceCartItem } from "../utils/cartPricing";
import { soundManager } from "../services/sound/SoundManager";
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();

  return (
    <ScopedCartProvider
      key={user?.id ?? "guest"}
      accountId={user?.id ?? "guest"}
    >
      {children}
    </ScopedCartProvider>
  );
}

function ScopedCartProvider({ children, accountId }) {
  const CART_STORAGE_KEY = `sportify-cart-${accountId}`;
  const [items, setItems] = useState(() => storageService.get(CART_STORAGE_KEY, []));
  const {
    getProductById,
    ready,
    loading,
    error
  } = useCatalogue();

  const liveItems = useMemo(() => {
    if (!ready) return items;

    return items.map((item) =>
      repriceCartItem(item, getProductById)
    );
  }, [items, ready, getProductById]);

  const hasUnavailableItems = liveItems.some(
    (item) => item.unavailable
  );

  const hasPriceChanges = liveItems.some(
    (item) => item.priceChanged
  );

  const catalogueReady = ready && !loading && !error;
    useEffect(() => {
      storageService.set(CART_STORAGE_KEY, items);
    }, [items]);

  const addItem = useCallback((item) => {
    const newItem = {
      ...item,
      cartId: item.cartId || crypto.randomUUID(),
      quantity: Math.max(1, Math.min(100, Number(item.quantity) || 1))
    };
    newItem.totalPrice =
  Math.round(newItem.unitPrice * newItem.quantity * 100) / 100;

    setItems((prev) => [newItem, ...prev]);
    soundManager.play("addToCart");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("disek-cart-bounce"));
    }
    return newItem;
  }, []);

  const removeItem = useCallback((cartId) => {
    setItems((prev) => prev.filter((item) => item.cartId !== cartId));
    soundManager.play("removeFromCart");
  }, []);

  const updateQuantity = useCallback((cartId, quantity) => {
    const safeQty = Math.max(
      1,
      Math.min(100, Math.trunc(Number(quantity) || 1))
    );

    setItems((prev) =>
      prev.map((item) => {
        if (item.cartId !== cartId) return item;

        const roster =
          item.designSnapshot?.teamRoster ??
          item.teamRoster ??
          [];

        if (roster.length > 0) return item;

        return {
          ...item,
          quantity: safeQty,
          totalPrice: item.unitPrice * safeQty,
          ...(item.designSnapshot
            ? {
                designSnapshot: {
                  ...item.designSnapshot,
                  quantity: safeQty
                }
              }
            : {})
        };
      })
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => {
    const count = liveItems.reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    const subtotal = Math.round(
      liveItems.reduce((sum, item) => {
        if (item.unavailable) return sum;

        return sum + Math.round(
          item.unitPrice * item.quantity * 100
        ) / 100;
      }, 0) * 100
    ) / 100;

    const shipping = calculateShipping(subtotal);
    const total = subtotal + shipping;

    return { count, subtotal, shipping, total };
  }, [liveItems]);
  return (
    <CartContext.Provider
      value={{
        items: liveItems,
        ...totals,
        catalogueReady,
        hasUnavailableItems,
        hasPriceChanges,
        catalogueError: error,
        addItem,
        removeItem,
        updateQuantity,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
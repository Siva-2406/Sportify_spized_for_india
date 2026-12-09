import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { storageService } from "../services";
import { calculateShipping } from "../utils/formatters";

const CART_STORAGE_KEY = "sportify-cart";
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => storageService.get(CART_STORAGE_KEY, []));

  useEffect(() => {
    storageService.set(CART_STORAGE_KEY, items);
  }, [items]);

  const addItem = useCallback((item) => {
    const newItem = {
      ...item,
      cartId: item.cartId || crypto.randomUUID(),
      quantity: Math.max(1, Math.min(100, Number(item.quantity) || 1))
    };
    newItem.totalPrice = newItem.unitPrice * newItem.quantity;

    setItems((prev) => [newItem, ...prev]);
    return newItem;
  }, []);

  const removeItem = useCallback((cartId) => {
    setItems((prev) => prev.filter((item) => item.cartId !== cartId));
  }, []);

  const updateQuantity = useCallback((cartId, quantity) => {
    const safeQty = Math.max(1, Math.min(100, Number(quantity) || 1));
    setItems((prev) =>
      prev.map((item) =>
        item.cartId === cartId
          ? {
              ...item,
              quantity: safeQty,
              totalPrice: item.unitPrice * safeQty
            }
          : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const shipping = calculateShipping(subtotal);
    const total = subtotal + shipping;
    return { count, subtotal, shipping, total };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        ...totals,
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

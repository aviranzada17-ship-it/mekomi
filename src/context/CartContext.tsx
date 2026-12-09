import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { CartItem } from "../types";

interface CartAddable {
  id: string;
  name: string;
  price: number;
}

interface CartContextValue {
  businessId: string | null;
  items: CartItem[];
  addItem: (businessId: string, item: CartAddable) => void;
  removeItem: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  clear: () => void;
  total: number;
  count: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = (bizId: string, item: CartAddable) => {
    setItems((prev) => {
      if (businessId && businessId !== bizId) {
        // switching businesses clears the previous cart
        setBusinessId(bizId);
        return [{ menuItemId: item.id, name: item.name, price: item.price, quantity: 1 }];
      }
      setBusinessId(bizId);
      const existing = prev.find((i) => i.menuItemId === item.id);
      if (existing) {
        return prev.map((i) =>
          i.menuItemId === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { menuItemId: item.id, name: item.name, price: item.price, quantity: 1 }];
    });
  };

  const removeItem = (menuItemId: string) => {
    setItems((prev) => prev.filter((i) => i.menuItemId !== menuItemId));
  };

  const updateQuantity = (menuItemId: string, quantity: number) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.menuItemId !== menuItemId)
        : prev.map((i) => (i.menuItemId === menuItemId ? { ...i, quantity } : i))
    );
  };

  const clear = () => {
    setItems([]);
    setBusinessId(null);
  };

  const total = useMemo(() => items.reduce((sum, i) => sum + i.price * i.quantity, 0), [items]);
  const count = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  return (
    <CartContext.Provider
      value={{ businessId, items, addItem, removeItem, updateQuantity, clear, total, count }}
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

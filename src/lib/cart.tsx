"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { Product } from "./data";

export type CartItem = {
  product: Product;
  qty: number;
  options: Record<string, string>;
  note?: string;
};

type CartCtx = {
  items: CartItem[];
  add: (item: CartItem) => void;
  remove: (id: string, options: Record<string, string>) => void;
  updateQty: (id: string, options: Record<string, string>, qty: number) => void;
  clear: () => void;
  count: number;
  total: number;
};

const Ctx = createContext<CartCtx | null>(null);
const key = (id: string, options: Record<string, string>) =>
  id + "::" + JSON.stringify(options);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("matboua-cart");
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (hydrated) localStorage.setItem("matboua-cart", JSON.stringify(items));
  }, [items, hydrated]);

  const add = (item: CartItem) => {
    setItems((prev) => {
      const k = key(item.product.id, item.options);
      const i = prev.findIndex((p) => key(p.product.id, p.options) === k);
      if (i >= 0) {
        const next = [...prev];
        next[i] = { ...next[i], qty: next[i].qty + item.qty };
        return next;
      }
      return [...prev, item];
    });
  };
  const remove = (id: string, options: Record<string, string>) =>
    setItems((prev) => prev.filter((p) => key(p.product.id, p.options) !== key(id, options)));
  const updateQty = (id: string, options: Record<string, string>, qty: number) =>
    setItems((prev) =>
      prev
        .map((p) => (key(p.product.id, p.options) === key(id, options) ? { ...p, qty } : p))
        .filter((p) => p.qty > 0)
    );
  const clear = () => setItems([]);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.qty * i.product.price, 0);

  return <Ctx.Provider value={{ items, add, remove, updateQty, clear, count, total }}>{children}</Ctx.Provider>;
}

export function useCart() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCart outside provider");
  return v;
}

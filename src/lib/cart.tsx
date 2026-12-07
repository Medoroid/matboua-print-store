"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  addCartItem,
  ApiError,
  createCart,
  deleteCartItem,
  errorMessage,
  getCart,
  updateCartItem,
  type Cart,
  type CartSelection,
} from "./api";

const CART_KEY = "galaxy-store-cart";

type CartContextValue = {
  cart: Cart | null;
  loading: boolean;
  error: string | null;
  count: number;
  subtotal: number;
  add: (productSlug: string, qty: number, selection: CartSelection) => Promise<void>;
  updateQty: (itemId: string, qty: number) => Promise<void>;
  remove: (itemId: string) => Promise<void>;
  refresh: () => Promise<void>;
  reset: () => Promise<void>;
  expire: () => Promise<void>;
  notice: string | null;
  dismissNotice: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const started = useRef(false);

  const bootstrap = useCallback(async (): Promise<Cart | null> => {
    setLoading(true);
    setError(null);
    try {
      const existing = localStorage.getItem(CART_KEY);
      let next: Cart;
      if (existing) {
        try {
          next = await getCart(existing);
        } catch (cause) {
          localStorage.removeItem(CART_KEY);
          next = await createCart();
          if (cause instanceof ApiError && cause.status === 404) {
            setNotice("السلة السابقة انتهت قبل إتمام الطلب، فبدأنا سلة جديدة. أضف المنتجات تاني.");
          }
        }
      } else {
        next = await createCart();
      }
      localStorage.setItem(CART_KEY, next.id);
      setCart(next);
      return next;
    } catch (cause) {
      const message = errorMessage(cause);
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void bootstrap();
  }, [bootstrap]);

  const ensureCart = useCallback(async () => cart || (await bootstrap()), [cart, bootstrap]);

  const add = useCallback(
    async (productSlug: string, qty: number, selection: CartSelection) => {
      const current = await ensureCart();
      if (!current) throw new Error(error || "تعذّر تجهيز السلة، حاول تحديث الصفحة.");
      try {
        const next = await addCartItem(current.id, { productSlug, qty, selection });
        setCart(next);
        setError(null);
        setNotice(null);
      } catch (cause) {
        // Serverless cold starts can drop an empty cart between page load and
        // add-to-cart. Recreate the cart and retry once instead of stranding
        // the shopper with "السلة مش موجودة".
        if (!(cause instanceof ApiError) || cause.status !== 404) throw cause;
        localStorage.removeItem(CART_KEY);
        const fresh = await createCart();
        localStorage.setItem(CART_KEY, fresh.id);
        const next = await addCartItem(fresh.id, { productSlug, qty, selection });
        setCart(next);
        setError(null);
        setNotice(null);
      }
    },
    [ensureCart, error],
  );

  const updateQty = useCallback(
    async (itemId: string, qty: number) => {
      if (!cart) return;
      try {
        setCart(await updateCartItem(cart.id, itemId, qty));
      } catch (cause) {
        if (cause instanceof ApiError && cause.status === 404) {
          await bootstrap();
          return;
        }
        setError(errorMessage(cause));
        throw cause;
      }
    },
    [cart, bootstrap],
  );

  const remove = useCallback(
    async (itemId: string) => {
      if (!cart) return;
      try {
        setCart(await deleteCartItem(cart.id, itemId));
      } catch (cause) {
        if (cause instanceof ApiError && cause.status === 404) {
          await bootstrap();
          return;
        }
        setError(errorMessage(cause));
        throw cause;
      }
    },
    [cart, bootstrap],
  );

  const expire = useCallback(async () => {
    // Server no longer has this cart: drop the client copy before any total or
    // confirm button can be shown for it.
    localStorage.removeItem(CART_KEY);
    setCart(null);
    setNotice("السلة السابقة انتهت قبل إتمام الطلب، فبدأنا سلة جديدة. أضف المنتجات تاني.");
    try {
      const next = await createCart();
      localStorage.setItem(CART_KEY, next.id);
      setCart(next);
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }, []);

  const refresh = useCallback(async () => {
    await bootstrap();
  }, [bootstrap]);

  const reset = useCallback(async () => {
    localStorage.removeItem(CART_KEY);
    setCart(null);
    setNotice(null);
    try {
      const next = await createCart();
      localStorage.setItem(CART_KEY, next.id);
      setCart(next);
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }, []);

  const count = cart?.items.reduce((sum, item) => sum + (item.available ? item.qty : 0), 0) || 0;
  const subtotal = cart?.subtotal || 0;

  return (
    <CartContext.Provider
      value={{ cart, loading, error, count, subtotal, add, updateQty, remove, refresh, reset, expire, notice, dismissNotice: () => setNotice(null) }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}

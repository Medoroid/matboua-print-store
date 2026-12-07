"use client";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";

type ToastValue = { show: (message: string, href?: string) => void };

const ToastContext = createContext<ToastValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<{ message: string; href?: string; id: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((message: string, href?: string) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ message, href, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {toast ? (
        <div
          className="fixed bottom-5 inset-x-4 sm:inset-x-auto sm:left-6 sm:right-auto z-[80] flex items-center gap-3 bg-ink text-paper px-5 py-4 shadow-lg max-w-md"
          role="status"
          aria-live="polite"
        >
          <Check size={18} className="text-gold shrink-0" />
          <span className="text-sm flex-1">{toast.message}</span>
          {toast.href ? (
            <Link href={toast.href} className="text-gold text-sm font-bold underline underline-offset-4 whitespace-nowrap">
              عرض السلة
            </Link>
          ) : null}
          <button onClick={() => setToast(null)} className="text-paper/70 hover:text-paper" aria-label="إغلاق التنبيه">
            ×
          </button>
        </div>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const value = useContext(ToastContext);
  return value ?? { show: () => undefined };
}

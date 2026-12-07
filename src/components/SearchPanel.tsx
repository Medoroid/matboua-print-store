"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { errorMessage, formatPrice, searchProducts, type Category, type Product } from "@/lib/api";
import { ProductVisual } from "./Visuals";

const QUICK = ["تابلوه", "مج", "تيشيرت", "أجندة"];

export function SearchPanel({ categories, onClose }: { categories: Category[]; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const latest = useRef("");

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    latest.current = trimmed;
    const timer = setTimeout(() => {
      if (latest.current !== trimmed) return;
      if (!trimmed) {
        setResults([]);
        setLoading(false);
        setError(null);
        setActive(-1);
        return;
      }
      setLoading(true);
      setError(null);
      searchProducts(trimmed)
        .then((data) => {
          if (latest.current !== trimmed) return;
          setResults(data.products);
          setActive(-1);
        })
        .catch((cause) => {
          if (latest.current !== trimmed) return;
          setError(errorMessage(cause));
          setResults([]);
        })
        .finally(() => {
          if (latest.current === trimmed) setLoading(false);
        });
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter" && active >= 0 && results[active]) {
      event.preventDefault();
      router.push(`/product/${results[active].slug}`);
    }
  };

  return (
    <div className="search-panel" role="dialog" aria-label="بحث في المتجر">
      <div className="container-page py-5">
        <div className="flex items-center gap-3 border-b-2 border-violet pb-3">
          <Search size={22} className="text-violet shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder="ابحث عن منتج، قسم أو مناسبة…"
            className="flex-1 min-w-0 bg-transparent border-0 outline-none text-[16px] text-ink placeholder:text-muted min-h-[44px] py-2.5"
            aria-label="كلمة البحث"
          />
          <button onClick={onClose} className="icon-btn" aria-label="إغلاق البحث">
            <X size={20} />
          </button>
        </div>

        {!query.trim() ? (
          <div className="pt-5">
            <p className="text-[12px] font-semibold tracking-[0.18em] text-pink-deep mb-3">الأكثر بحثًا</p>
            <div className="flex flex-wrap gap-2">
              {QUICK.map((word) => (
                <button key={word} className="search-chip" onClick={() => setQuery(word)}>
                  {word}
                </button>
              ))}
            </div>
            {categories.length > 0 ? (
              <div className="pt-5">
                <p className="text-[12px] font-semibold tracking-[0.18em] text-pink-deep mb-3">تصفّح الأقسام</p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <Link
                      key={category.slug}
                      href={`/category/${category.slug}`}
                      onClick={onClose}
                      className="search-chip"
                    >
                      {category.nameAr}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="pt-4" aria-live="polite" aria-busy={loading}>
            {loading ? <p className="text-sm text-muted py-4">بندوّر…</p> : null}
            {error ? <p className="text-sm text-pink-deep py-4">{error}</p> : null}
            {!loading && !error && results.length === 0 && query.trim() ? (
              <div className="py-4">
                <p className="font-semibold text-ink mb-1">مفيش نتائج لـ «{query.trim()}»</p>
                <p className="text-sm text-muted mb-4">جرّب كلمة أقصر أو اختار من الأقسام.</p>
                <div className="flex flex-wrap gap-2">
                  {QUICK.map((word) => (
                    <button key={word} className="search-chip" onClick={() => setQuery(word)}>
                      {word}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            {!loading && results.length > 0 ? (
              <div>
                {results.map((product, index) => (
                  <Link
                    key={product.id}
                    href={`/product/${product.slug}`}
                    onClick={onClose}
                    className={`search-result ${index === active ? "bg-violet-soft" : ""}`}
                  >
                    <span className="relative w-14 h-[70px] overflow-hidden bg-paper-2 block">
                      <ProductVisual mark={product.visual?.mark} accent={product.visual?.accent} />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-[14px] text-ink truncate">{product.nameAr}</span>
                      <span className="block text-[12px] text-muted">{product.category.nameAr}</span>
                    </span>
                    <span className="font-bold text-[13px] text-ink whitespace-nowrap">
                      {formatPrice(product.basePrice, product.currency)}
                    </span>
                  </Link>
                ))}
                <div className="pt-4">
                  <Link href={`/products?q=${encodeURIComponent(query.trim())}`} onClick={onClose} className="link-arrow text-sm">
                    شوف كل النتائج
                  </Link>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

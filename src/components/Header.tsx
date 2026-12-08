"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ShoppingBag, Menu, X, Search, Sparkles } from "lucide-react";
import { useCart } from "@/lib/cart";
import { assetUrl, formatPrice, type Brand, type Category } from "@/lib/api";
import { SITE } from "@/lib/brand";
import { SearchPanel } from "./SearchPanel";

export function Header({ brand, categories }: { brand: Brand | null; categories: Category[] }) {
  const { count } = useCart();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const freeFrom = brand?.freeShippingFrom || 1500;
  const displayName = brand?.nameAr || brand?.name || SITE.fallbackName;
  const latinName = brand?.name || SITE.latin;

  const navLinks = [
    ...categories.slice(0, 3).map((category) => ({
      href: `/category/${category.slug}`,
      label: category.nameAr,
    })),
    { href: "/gallery", label: "أعمالنا" },
    { href: "/custom-print", label: "صمّم منتجك" },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const node = menuRef.current;
    const focusable = node?.querySelectorAll<HTMLElement>("a, button");
    focusable?.[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      if (event.key !== "Tab" || !focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const closeSearch = () => {
    setSearchOpen(false);
    searchButtonRef.current?.focus();
  };

  return (
    <header className="site-header">
      {!scrolled ? (
        <p className="announce">
          طباعة حسب الطلب — شحن لكل المحافظات — <b>شحن مجاني من {formatPrice(freeFrom, brand?.currencyLabel || SITE.currencyLabel)}</b>
        </p>
      ) : null}
      <div className="container-page header-in">
        <Link href="/" className="flex items-center gap-3 shrink-0" aria-label={`${displayName} — الرئيسية`}>
          <span className="logo-badge">
            {brand?.logo ? (
              <Image src={assetUrl(brand.logo)} alt={`شعار ${displayName}`} width={66} height={44} priority />
            ) : (
              <Sparkles size={22} className="text-violet" aria-hidden="true" />
            )}
          </span>
          <span>
            <span className="brand-name font-display">{displayName}</span>
            <span className="brand-sub">{latinName}</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="التنقل الرئيسي">
          {navLinks.map((link) => {
            const active = link.href !== "/custom-print" && pathname.startsWith(link.href);
            return (
              <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined}>
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <button
            ref={searchButtonRef}
            className="icon-btn"
            onClick={() => setSearchOpen((value) => !value)}
            aria-label="بحث"
            aria-expanded={searchOpen}
          >
            <Search size={21} />
          </button>
          <Link href="/cart" className="icon-btn" aria-label={`السلة${count > 0 ? ` — ${count} منتج` : ""}`}>
            <ShoppingBag size={22} />
            {count > 0 ? <span className="cart-count">{count}</span> : null}
          </Link>
          <button
            className="icon-btn lg:hidden"
            onClick={() => setMenuOpen((value) => !value)}
            aria-label="القائمة"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {searchOpen ? <SearchPanel categories={categories} onClose={closeSearch} /> : null}

      {menuOpen ? (
        <div ref={menuRef} className="lg:hidden border-t border-line bg-paper px-4 py-5">
          <nav aria-label="قائمة الموبايل" className="grid gap-1">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/category/${category.slug}`}
                onClick={() => setMenuOpen(false)}
                className="min-h-[44px] flex items-center px-2 text-[16px] font-semibold text-ink hover:text-violet"
              >
                {category.nameAr}
              </Link>
            ))}
            <Link
              href="/gallery"
              onClick={() => setMenuOpen(false)}
              className="min-h-[44px] flex items-center px-2 text-[16px] font-semibold text-ink hover:text-violet"
            >
              أعمالنا
            </Link>
          </nav>
          <Link href="/custom-print" onClick={() => setMenuOpen(false)} className="btn btn-violet btn-block mt-4">
            صمّم منتجك
          </Link>
        </div>
      ) : null}
    </header>
  );
}

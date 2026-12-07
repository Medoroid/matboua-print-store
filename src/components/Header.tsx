"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ShoppingBag, Menu, X, Search } from "lucide-react";
import { useCart } from "@/lib/cart";

const links = [
  { href: "/category/gifts-decor", label: "هدايا وديكور" },
  { href: "/category/print-on-demand", label: "اطبع حسب طلبك" },
  { href: "/category/planners", label: "الأجندات" },
  { href: "/gift-boxes", label: "صناديق الهدايا" },
  { href: "/gallery", label: "أعمالنا" },
];

export function Header() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 bg-paper/95 backdrop-blur border-b border-line">
      <div className="bg-ink text-paper text-center text-xs sm:text-sm py-2 px-4 font-medium tracking-wide">
        طباعة حسب الطلب — شحن لكل المحافظات — تغليف هدايا مجاني على الطلبات فوق 500 ج.م
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between h-20 gap-4">
          <button className="lg:hidden p-2 -mr-2" onClick={() => setOpen(!open)} aria-label="القائمة">
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>

          <Link href="/" className="flex items-center gap-3 shrink-0">
            <Image src="/logo.jpeg" alt="مطبوعة" width={56} height={56} className="rounded-full object-cover border-2 border-gold/60" priority />
            <div className="leading-none">
              <span className="font-display text-2xl sm:text-3xl font-extrabold text-ink block">مطبوعة</span>
              <span className="text-[11px] text-muted tracking-[0.18em] hidden sm:block mt-1">PRINT & GIFT STUDIO</span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-7">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="text-[15px] font-semibold text-ink/80 hover:text-magenta transition-colors relative group">
                {l.label}
                <span className="absolute -bottom-1 right-0 w-0 h-[2px] bg-magenta transition-all group-hover:w-full" />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/category/print-on-demand" className="p-2 hover:text-magenta transition-colors" aria-label="بحث">
              <Search size={22} />
            </Link>
            <Link href="/cart" className="relative p-2 hover:text-magenta transition-colors" aria-label="السلة">
              <ShoppingBag size={24} />
              {count > 0 && (
                <span className="absolute -top-0 -left-0 bg-magenta text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {count}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-line bg-paper px-4 py-5 space-y-4">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block text-lg font-semibold text-ink hover:text-magenta">
              {l.label}
            </Link>
          ))}
          <Link href="/custom-print" onClick={() => setOpen(false)} className="btn-primary w-full justify-center mt-4">
            صمّم منتجك الآن
          </Link>
        </div>
      )}
    </header>
  );
}

"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  AlertTriangle,
  FolderTree,
  Images,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
  Palette,
  Printer,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TicketPercent,
  Truck,
} from "lucide-react";
import { adminStats, isSessionError } from "@/lib/admin";
import { useAdmin } from "./AdminProvider";

type NavItem = {
  href: string;
  label: string;
  icon: typeof Package;
  exact?: boolean;
  badge?: "orders" | "print";
  /** Route exists but its API is not deployed yet. */
  pending?: boolean;
};

export const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "نظرة عامة", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "الطلبات", icon: ShoppingBag, badge: "orders" },
  { href: "/admin/print", label: "طابور الطباعة", icon: Printer, badge: "print" },
  { href: "/admin/products", label: "المنتجات", icon: Package },
  { href: "/admin/categories", label: "الأقسام", icon: FolderTree },
  { href: "/admin/brands", label: "الهوية والبراند", icon: Palette },
  { href: "/admin/coupons", label: "الكوبونات", icon: TicketPercent, pending: true },
  { href: "/admin/shipping", label: "الشحن", icon: Truck, pending: true },
  { href: "/admin/media", label: "مكتبة الوسائط", icon: Images, pending: true },
  { href: "/admin/settings", label: "الإعدادات", icon: Settings },
];

function isActive(pathname: string, item: NavItem) {
  const clean = pathname.replace(/\/+$/, "") || "/admin";
  if (item.exact) return clean === item.href;
  return clean === item.href || clean.startsWith(`${item.href}/`);
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { status, user, brandName, brandLogo, loggingIn, loginError, signIn, signOut, revision, refresh } = useAdmin();
  const pathname = usePathname() || "/admin";

  if (status === "checking") {
    return (
      <div className="container-page py-24 text-center text-muted" role="status">
        <Loader2 size={26} className="mx-auto mb-3 animate-spin text-violet" aria-hidden="true" />
        بنتحقق من جلسة الإدارة…
      </div>
    );
  }

  if (status === "anon") {
    return <AdminLogin loggingIn={loggingIn} error={loginError} onSubmit={signIn} brandName={brandName} brandLogo={brandLogo} />;
  }

  const current = ADMIN_NAV.find((item) => isActive(pathname, item));
  const title = current?.label || "لوحة الإدارة";

  return (
    <div className="container-page py-6 lg:py-8">
      <div className="grid lg:grid-cols-[248px_1fr] gap-4 lg:gap-8 items-start">
        <aside className="admin-aside on-dark" aria-label="تنقل الإدارة">
          <Link href="/admin" className="admin-brand">
            <span className="admin-brand-mark">
              {brandLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={brandLogo} alt="" />
              ) : (
                <Sparkles size={20} aria-hidden="true" />
              )}
            </span>
            <span className="min-w-0">
              <span className="block font-display font-bold text-base leading-tight truncate">
                {brandName || "المتجر"}
              </span>
              <span className="block text-[11px] text-paper/60 leading-tight">لوحة الإدارة</span>
            </span>
          </Link>
          <AdminNav pathname={pathname} revision={revision} />
        </aside>

        <section className="min-w-0">
          <div className="admin-topbar">
            <div className="min-w-0">
              <p className="section-label mb-1">{title}</p>
              <h1 className="font-display text-2xl sm:text-3xl text-ink truncate">
                أهلاً {user?.name || "بالفريق"}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={refresh} className="btn btn-outline btn-sm">
                <RefreshCw size={16} aria-hidden="true" /> تحديث
              </button>
              <button type="button" onClick={signOut} className="btn btn-ghost btn-sm text-ink">
                <LogOut size={16} aria-hidden="true" /> خروج
              </button>
            </div>
          </div>

          <nav className="admin-mobile-tabs lg:hidden" aria-label="أقسام الإدارة">
            {ADMIN_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(pathname, item) ? "page" : undefined}
                className={`admin-mobile-tab ${isActive(pathname, item) ? "is-active" : ""}`}
              >
                <item.icon size={16} aria-hidden="true" /> {item.label}
              </Link>
            ))}
          </nav>

          {children}
        </section>
      </div>
    </div>
  );
}

function AdminNav({ pathname, revision }: { pathname: string; revision: number }) {
  const { token, expire } = useAdmin();
  const [counts, setCounts] = useState<{ orders: number; print: number } | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    void (async () => {
      try {
        const stats = await adminStats(token);
        if (!cancelled) setCounts({ orders: stats.orders, print: stats.printQueue });
      } catch (cause) {
        if (isSessionError(cause)) expire();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, revision, expire]);

  return (
    <nav className="admin-nav" aria-label="أقسام الإدارة">
      {ADMIN_NAV.map((item) => {
        const active = isActive(pathname, item);
        const badgeValue = item.badge ? counts?.[item.badge] : undefined;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`admin-nav-item ${active ? "is-active" : ""}`}
          >
            <item.icon size={19} aria-hidden="true" />
            <span className="flex-1 text-start">{item.label}</span>
            {item.pending ? <span className="admin-nav-soon">لاحقًا</span> : null}
            {badgeValue ? <span className="admin-count">{badgeValue}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}

function AdminLogin({
  loggingIn,
  error,
  onSubmit,
  brandName,
  brandLogo,
}: {
  loggingIn: boolean;
  error: string | null;
  onSubmit: (email: string, password: string) => Promise<void>;
  brandName?: string;
  brandLogo?: string | null;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    void onSubmit(email, password);
  }

  return (
    <div className="container-page py-16 sm:py-20">
      <div className="max-w-md mx-auto border border-line bg-paper-2 p-8 sm:p-10">
        <div className="flex items-center gap-3 mb-7 pb-6 border-b border-line">
          {brandLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={brandLogo} alt="" className="h-11 w-auto object-contain" />
          ) : (
            <span className="w-11 h-11 grid place-items-center rounded-full border border-line bg-white text-violet">
              <Sparkles size={20} aria-hidden="true" />
            </span>
          )}
          <div>
            <span className="font-display text-lg font-extrabold text-ink block leading-tight">
              {brandName || "المتجر"}
            </span>
            <span className="text-[11px] text-muted">لوحة الإدارة</span>
          </div>
        </div>
        <p className="section-label mb-3">إدارة المتجر</p>
        <h1 className="font-display text-3xl text-ink mb-2">دخول الأدمن</h1>
        <p className="text-sm text-muted leading-relaxed mb-7">
          الصفحة دي مخصصة لفريق المتجر. الدخول بيتم من نفس حساب الـ API.
        </p>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-muted mb-2" htmlFor="admin-email">
              البريد الإلكتروني
            </label>
            <input
              id="admin-email"
              type="email"
              required
              className="field"
              dir="ltr"
              autoComplete="username"
              disabled={loggingIn}
              aria-invalid={error ? true : undefined}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-muted mb-2" htmlFor="admin-password">
              كلمة المرور
            </label>
            <input
              id="admin-password"
              type="password"
              required
              className="field"
              dir="ltr"
              autoComplete="current-password"
              disabled={loggingIn}
              aria-invalid={error ? true : undefined}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          {error ? (
            <p className="text-sm text-pink-deep flex items-start gap-2" role="alert">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
              {error}
            </p>
          ) : null}
          <button type="submit" disabled={loggingIn} className="btn btn-violet btn-block">
            {loggingIn ? (
              <>
                <Loader2 size={18} className="animate-spin" aria-hidden="true" /> بندخل…
              </>
            ) : (
              <>
                <ShieldCheck size={18} aria-hidden="true" /> دخول
              </>
            )}
          </button>
        </form>
        <p className="text-xs text-muted mt-6 leading-relaxed">
          لو الحساب مش موجود، اطلب من مسؤول النظام إنشاء حساب إدارة على الـ API.
        </p>
      </div>
    </div>
  );
}

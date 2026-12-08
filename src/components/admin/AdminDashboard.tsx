"use client";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  Download,
  Loader2,
  LogOut,
  Package,
  Printer,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { ApiError, errorMessage, formatPrice } from "@/lib/api";
import {
  adminLogin,
  adminMe,
  adminOrder,
  adminOrders,
  adminPrintJobs,
  adminProducts,
  adminSettings,
  adminStats,
  adminToken,
  clearAdminToken,
  patchAdminOrder,
  patchAdminProduct,
  patchAdminSettings,
  patchPrintJob,
  saveAdminToken,
  type AdminOrder,
  type AdminOrderSummary,
  type AdminPrintJob,
  type AdminProduct,
  type AdminSettings as AdminSettingsType,
  type AdminStats,
  type AdminUser,
} from "@/lib/admin";

const ORDER_STATUS: Record<string, string> = {
  new: "جديد",
  confirmed: "مؤكد",
  printing: "قيد الطباعة",
  ready: "جاهز",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

const ORDER_STATUS_TONE: Record<string, string> = {
  new: "admin-chip-new",
  confirmed: "admin-chip-confirmed",
  printing: "admin-chip-printing",
  ready: "admin-chip-ready",
  shipped: "admin-chip-shipped",
  delivered: "admin-chip-delivered",
  cancelled: "admin-chip-cancelled",
};

const PAYMENT_STATUS: Record<string, string> = {
  awaiting_transfer: "في انتظار التحويل",
  due_on_delivery: "مستحق عند الاستلام",
  paid: "مدفوع",
  refunded: "مسترد",
};

const JOB_STATUS: Record<string, string> = {
  queued: "في الانتظار",
  printing: "قيد الطباعة",
  done: "تم",
  hold: "معلّق",
  cancelled: "ملغي",
};

const JOB_STATUS_TONE: Record<string, string> = {
  queued: "admin-chip-new",
  printing: "admin-chip-printing",
  done: "admin-chip-delivered",
  hold: "admin-chip-hold",
  cancelled: "admin-chip-cancelled",
};

const NEXT_STEP: Record<string, { status: string; label: string }> = {
  new: { status: "confirmed", label: "تأكيد الطلب" },
  confirmed: { status: "printing", label: "ابدأ الطباعة" },
  printing: { status: "ready", label: "جاهز للشحن" },
  ready: { status: "shipped", label: "تم الشحن" },
  shipped: { status: "delivered", label: "تم التسليم" },
};

const PRINT_GROUPS = [
  { key: "queued", label: "في الانتظار" },
  { key: "printing", label: "قيد الطباعة" },
  { key: "done", label: "منتهي" },
  { key: "hold", label: "معلّق" },
] as const;

const DATE_RANGES = [
  { key: "all", label: "كل التواريخ", days: 0 },
  { key: "today", label: "اليوم", days: 1 },
  { key: "7", label: "7 أيام", days: 7 },
  { key: "30", label: "30 يوم", days: 30 },
] as const;

type Tab = "overview" | "orders" | "print" | "products" | "settings";

const TABS: { id: Tab; label: string; icon: typeof ShoppingBag }[] = [
  { id: "overview", label: "نظرة عامة", icon: TrendingUp },
  { id: "orders", label: "الطلبات", icon: ShoppingBag },
  { id: "print", label: "طابور الطباعة", icon: Printer },
  { id: "products", label: "المنتجات", icon: Package },
  { id: "settings", label: "الإعدادات", icon: Settings },
];

function loginMessage(cause: unknown) {
  if (cause instanceof ApiError) {
    if (cause.status === 401 || cause.status === 403) return "البريد أو كلمة المرور غير صحيحة.";
    if (cause.status >= 500) return "خدمة الدخول مش متاحة دلوقتي — جرّب تاني بعد شوية.";
  }
  return errorMessage(cause);
}

function money(value: number) {
  return formatPrice(value);
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" });
}

function specValue(spec: Record<string, unknown>, key: string) {
  const value = spec?.[key];
  return typeof value === "string" ? value : "";
}

function StatusChip({ status, kind = "order" }: { status: string; kind?: "order" | "job" }) {
  const tone = (kind === "job" ? JOB_STATUS_TONE : ORDER_STATUS_TONE)[status] || "admin-chip-hold";
  const label = (kind === "job" ? JOB_STATUS : ORDER_STATUS)[status] || status;
  return <span className={`admin-chip ${tone}`}>{label}</span>;
}

type ProductDraft = { basePrice: string; stock: string };

export function AdminDashboard({
  brandName,
  brandLogo,
}: {
  brandName?: string;
  brandLogo?: string | null;
}) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [login, setLogin] = useState({ email: "", password: "" });
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [orders, setOrders] = useState<AdminOrderSummary[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderFilter, setOrderFilter] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderRange, setOrderRange] = useState<(typeof DATE_RANGES)[number]["key"]>("all");
  const [printJobs, setPrintJobs] = useState<AdminPrintJob[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [settings, setSettings] = useState<AdminSettingsType>({});
  const [savedSettings, setSavedSettings] = useState<AdminSettingsType>({});
  const [productEdits, setProductEdits] = useState<Record<string, ProductDraft>>({});
  const [productErrors, setProductErrors] = useState<Record<string, string>>({});

  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderEdit, setOrderEdit] = useState({ status: "", paymentStatus: "", note: "" });
  const [savingOrder, setSavingOrder] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleFailure = useCallback((cause: unknown) => {
    const sessionExpired =
      cause instanceof ApiError && (cause.status === 401 || cause.status === 403);
    setError(errorMessage(cause));
    if (sessionExpired) {
      clearAdminToken();
      setToken(null);
      setUser(null);
      setSelectedOrder(null);
      setLoginError("انتهت الجلسة — سجّل الدخول تاني.");
    }
  }, []);

  const refreshAll = useCallback(
    async (accessToken: string) => {
      try {
        const [nextStats, nextOrders, nextJobs, nextProducts, nextSettings] = await Promise.all([
          adminStats(accessToken),
          adminOrders(accessToken),
          adminPrintJobs(accessToken),
          adminProducts(accessToken),
          adminSettings(accessToken),
        ]);
        setStats(nextStats);
        setOrders(nextOrders);
        setPrintJobs(nextJobs);
        setProducts(nextProducts);
        setSettings(nextSettings);
        setSavedSettings(nextSettings);
        setProductErrors({});
        setProductEdits(
          Object.fromEntries(
            nextProducts.map((product) => [
              product.id,
              {
                basePrice: String(product.basePrice),
                stock: product.stock === null ? "" : String(product.stock),
              },
            ]),
          ),
        );
      } catch (cause) {
        handleFailure(cause);
      } finally {
        setLoading(false);
        setOrdersLoading(false);
      }
    },
    [handleFailure],
  );

  useEffect(() => {
    void (async () => {
      const saved = adminToken();
      if (!saved) {
        setChecking(false);
        return;
      }
      try {
        const me = await adminMe(saved);
        if (me.role !== "admin") throw new Error("الحساب ده مش حساب إدارة.");
        setToken(saved);
        setUser(me);
        setLoading(true);
        await refreshAll(saved);
      } catch (cause) {
        clearAdminToken();
        if (cause instanceof ApiError && (cause.status === 401 || cause.status === 403)) {
          setLoginError("انتهت الجلسة — سجّل الدخول تاني.");
        }
      } finally {
        setChecking(false);
      }
    })();
  }, [refreshAll]);

  async function submitLogin(event: FormEvent) {
    event.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const result = await adminLogin(login.email.trim(), login.password);
      if (result.user.role !== "admin") {
        setLoginError("الحساب ده مش حساب إدارة.");
        return;
      }
      saveAdminToken(result.token);
      setToken(result.token);
      setUser(result.user);
      setLogin({ email: "", password: "" });
      setLoading(true);
      setOrdersLoading(true);
      setError(null);
      await refreshAll(result.token);
    } catch (cause) {
      setLoginError(loginMessage(cause));
    } finally {
      setLoggingIn(false);
    }
  }

  function logout() {
    clearAdminToken();
    setToken(null);
    setUser(null);
    setStats(null);
    setOrders([]);
    setSelectedOrder(null);
    setProducts([]);
    setPrintJobs([]);
    setSettings({});
    setSavedSettings({});
    setLoginError(null);
    setError(null);
    setNotice(null);
    setTab("overview");
  }

  async function loadOrder(number: string) {
    if (!token) return;
    setOrderLoading(true);
    setError(null);
    setSelectedOrder(null);
    try {
      const order = await adminOrder(token, number);
      setSelectedOrder(order);
      setOrderEdit({ status: order.status, paymentStatus: order.paymentStatus, note: order.note || "" });
    } catch (cause) {
      handleFailure(cause);
    } finally {
      setOrderLoading(false);
    }
  }

  async function saveOrder(statusOverride?: string, paymentOverride?: string) {
    if (!token || !selectedOrder) return;
    setSavingOrder(true);
    setError(null);
    setNotice(null);
    try {
      await patchAdminOrder(token, selectedOrder.number, {
        status: statusOverride || orderEdit.status,
        paymentStatus: paymentOverride || orderEdit.paymentStatus,
        note: orderEdit.note.trim() || undefined,
      });
      const [fresh, nextOrders, nextStats] = await Promise.all([
        adminOrder(token, selectedOrder.number),
        adminOrders(token),
        adminStats(token),
      ]);
      setSelectedOrder(fresh);
      setOrderEdit({ status: fresh.status, paymentStatus: fresh.paymentStatus, note: fresh.note || "" });
      setOrders(nextOrders);
      setStats(nextStats);
      setNotice(`تم تحديث الطلب ${fresh.number}`);
    } catch (cause) {
      handleFailure(cause);
    } finally {
      setSavingOrder(false);
    }
  }

  async function confirmCancel() {
    if (!token || !cancelTarget) return;
    setCancelling(true);
    setError(null);
    try {
      await patchAdminOrder(token, cancelTarget, { status: "cancelled" });
      setCancelTarget(null);
      setSelectedOrder(null);
      const [nextOrders, nextStats, nextJobs] = await Promise.all([
        adminOrders(token),
        adminStats(token),
        adminPrintJobs(token),
      ]);
      setOrders(nextOrders);
      setStats(nextStats);
      setPrintJobs(nextJobs);
      setNotice(`تم إلغاء الطلب ${cancelTarget}`);
    } catch (cause) {
      handleFailure(cause);
    } finally {
      setCancelling(false);
    }
  }

  async function updateJob(id: string, status: string) {
    if (!token) return;
    setError(null);
    setNotice(null);
    try {
      await patchPrintJob(token, id, status);
      const [nextJobs, nextStats] = await Promise.all([adminPrintJobs(token), adminStats(token)]);
      setPrintJobs(nextJobs);
      setStats(nextStats);
      if (selectedOrder) {
        setSelectedOrder(await adminOrder(token, selectedOrder.number));
      }
      setNotice("تم تحديث حالة الطباعة");
    } catch (cause) {
      handleFailure(cause);
    }
  }

  async function saveProduct(product: AdminProduct) {
    if (!token) return;
    const edits = productEdits[product.id];
    if (!edits) return;
    const price = Number(edits.basePrice);
    if (!Number.isFinite(price) || price < 1) {
      setProductErrors((current) => ({ ...current, [product.id]: "السعر لازم يكون رقم أكبر من صفر." }));
      return;
    }
    const stockValue = edits.stock.trim() === "" ? null : Number(edits.stock);
    if (
      product.fulfillment !== "pod" &&
      (stockValue === null || !Number.isInteger(stockValue) || stockValue < 0)
    ) {
      setProductErrors((current) => ({ ...current, [product.id]: "المخزون لازم يكون رقم صحيح غير سالب." }));
      return;
    }
    setProductErrors((current) => {
      const next = { ...current };
      delete next[product.id];
      return next;
    });
    setError(null);
    setNotice(null);
    try {
      const updated = await patchAdminProduct(token, product.id, {
        basePrice: Math.round(price),
        stock: product.fulfillment === "pod" ? null : stockValue,
      });
      setProducts((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setProductEdits((current) => ({
        ...current,
        [updated.id]: {
          basePrice: String(updated.basePrice),
          stock: updated.stock === null ? "" : String(updated.stock),
        },
      }));
      setNotice(`تم تحديث ${updated.nameAr}`);
    } catch (cause) {
      handleFailure(cause);
    }
  }

  function resetProduct(product: AdminProduct) {
    setProductEdits((current) => ({
      ...current,
      [product.id]: {
        basePrice: String(product.basePrice),
        stock: product.stock === null ? "" : String(product.stock),
      },
    }));
    setProductErrors((current) => {
      const next = { ...current };
      delete next[product.id];
      return next;
    });
  }

  async function toggleProduct(product: AdminProduct) {
    if (!token) return;
    setError(null);
    setNotice(null);
    try {
      const updated = await patchAdminProduct(token, product.id, { active: !product.active });
      setProducts((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setNotice(updated.active ? `تم تفعيل ${updated.nameAr}` : `تم إخفاء ${updated.nameAr}`);
    } catch (cause) {
      handleFailure(cause);
    }
  }

  async function saveSettings(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setError(null);
    setNotice(null);
    try {
      const saved = await patchAdminSettings(token, settings);
      setSettings(saved);
      setSavedSettings(saved);
      setNotice("تم حفظ الإعدادات");
    } catch (cause) {
      handleFailure(cause);
    }
  }

  function retry() {
    if (!token) return;
    setLoading(true);
    setError(null);
    setNotice(null);
    void refreshAll(token);
  }

  function exportCsv() {
    const rows = [
      ["رقم الطلب", "العميل", "الهاتف", "الحالة", "الدفع", "الإجمالي", "التاريخ"],
      ...visibleOrders.map((order) => [
        order.number,
        order.customer.name,
        order.customer.phone,
        ORDER_STATUS[order.status] || order.status,
        PAYMENT_STATUS[order.paymentStatus] || order.paymentStatus,
        String(order.total),
        order.createdAt,
      ]),
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { "": orders.length };
    for (const order of orders) counts[order.status] = (counts[order.status] || 0) + 1;
    return counts;
  }, [orders]);

  const [now] = useState(() => Date.now());

  const visibleOrders = orders.filter((order) => {
    const needle = orderSearch.trim().toLowerCase();
    const days = DATE_RANGES.find((range) => range.key === orderRange)?.days || 0;
    const since = days ? now - days * 24 * 60 * 60 * 1000 : 0;
    if (orderFilter && order.status !== orderFilter) return false;
    if (since && new Date(order.createdAt).getTime() < since) return false;
    if (!needle) return true;
    return (
      order.number.toLowerCase().includes(needle) ||
      order.customer.name.toLowerCase().includes(needle) ||
      order.customer.phone.toLowerCase().includes(needle)
    );
  });

  const newOrders = statusCounts.new || 0;
  const queuedJobs = printJobs.filter((job) => job.status === "queued").length;
  const settingsDirty = JSON.stringify(settings) !== JSON.stringify(savedSettings);

  if (checking) {
    return (
      <div className="container-page py-24 text-center text-muted" role="status">
        <Loader2 size={26} className="mx-auto mb-3 animate-spin text-violet" />
        بنتحقق من جلسة الإدارة…
      </div>
    );
  }

  if (!token) {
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
          <form onSubmit={submitLogin} className="space-y-4">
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
                aria-invalid={loginError ? true : undefined}
                value={login.email}
                onChange={(event) => setLogin({ ...login, email: event.target.value })}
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
                aria-invalid={loginError ? true : undefined}
                value={login.password}
                onChange={(event) => setLogin({ ...login, password: event.target.value })}
              />
            </div>
            {loginError ? (
              <p className="text-sm text-pink-deep flex items-start gap-2" role="alert">
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                {loginError}
              </p>
            ) : null}
            <button type="submit" disabled={loggingIn} className="btn btn-violet btn-block">
              {loggingIn ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> بندخل…
                </>
              ) : (
                <>
                  <ShieldCheck size={18} /> دخول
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

  return (
    <div className="container-page py-8 lg:py-10">
      <div className="grid lg:grid-cols-[240px_1fr] gap-4 lg:gap-8 items-start">
        <aside className="admin-aside on-dark" aria-label="تنقل الإدارة">
          <div className="admin-brand">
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
          </div>
          <nav className="admin-nav" aria-label="أقسام الإدارة">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-current={tab === item.id ? "page" : undefined}
                className={`admin-nav-item ${tab === item.id ? "is-active" : ""}`}
              >
                <item.icon size={19} aria-hidden="true" />
                <span className="flex-1 text-start">{item.label}</span>
                {item.id === "orders" && newOrders ? (
                  <span className="admin-count">{newOrders}</span>
                ) : null}
                {item.id === "print" && queuedJobs ? (
                  <span className="admin-count">{queuedJobs}</span>
                ) : null}
              </button>
            ))}
          </nav>
        </aside>

        <section className="min-w-0">
          <div className="admin-topbar">
            <div className="min-w-0">
              <p className="section-label mb-1">لوحة الإدارة</p>
              <h1 className="font-display text-2xl sm:text-3xl text-ink truncate">
                أهلاً {user?.name || "بالفريق"}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={retry}
                className="btn btn-outline btn-sm"
                disabled={loading}
              >
                <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> تحديث
              </button>
              <button type="button" onClick={logout} className="btn btn-ghost btn-sm text-ink">
                <LogOut size={16} /> خروج
              </button>
            </div>
          </div>

          <div className="admin-mobile-tabs lg:hidden" role="tablist" aria-label="أقسام الإدارة">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`admin-mobile-tab ${tab === item.id ? "is-active" : ""}`}
              >
                <item.icon size={16} aria-hidden="true" /> {item.label}
              </button>
            ))}
          </div>

          {error ? (
            <div className="api-notice" role="alert">
              <AlertTriangle size={18} className="shrink-0" />
              <span className="flex-1">{error}</span>
              <button type="button" onClick={retry} className="underline font-bold whitespace-nowrap">
                إعادة المحاولة
              </button>
            </div>
          ) : null}
          {notice ? (
            <div
              className="mb-6 flex items-center gap-2 border border-ok bg-white px-4 py-3 text-sm text-ok"
              role="status"
            >
              <Check size={17} /> {notice}
            </div>
          ) : null}

          {tab === "overview" ? (
            <Overview
              stats={stats}
              onOpenOrder={(number) => {
                setTab("orders");
                void loadOrder(number);
              }}
              onRetry={retry}
            />
          ) : null}

          {tab === "orders" ? (
            <div>
              <div className="mb-5">
                <h2 className="font-display text-2xl text-ink">الطلبات</h2>
                <p className="text-sm text-muted mt-1">كل طلب من لحظة وصوله لحد تسليمه.</p>
              </div>

              <div className="grid gap-3 mb-4">
                <div className="relative max-w-[360px]">
                  <Search
                    size={16}
                    className="absolute inset-y-0 start-3 my-auto text-muted pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    className="field ps-9"
                    type="search"
                    placeholder="ابحث برقم الطلب أو الاسم أو الهاتف…"
                    aria-label="بحث في الطلبات"
                    value={orderSearch}
                    onChange={(event) => setOrderSearch(event.target.value)}
                  />
                </div>

                <div className="admin-chips" role="group" aria-label="فلتر حالة الطلب">
                  <button
                    type="button"
                    onClick={() => setOrderFilter("")}
                    className={`admin-chip admin-chip-filter ${!orderFilter ? "is-active" : ""}`}
                  >
                    الكل <span className="admin-chip-count">{orders.length}</span>
                  </button>
                  {Object.entries(ORDER_STATUS).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setOrderFilter(value)}
                      className={`admin-chip admin-chip-filter ${ORDER_STATUS_TONE[value]} ${
                        orderFilter === value ? "is-active" : ""
                      }`}
                    >
                      {label} <span className="admin-chip-count">{statusCounts[value] || 0}</span>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    className="field max-w-[180px]"
                    value={orderRange}
                    onChange={(event) =>
                      setOrderRange(event.target.value as (typeof DATE_RANGES)[number]["key"])
                    }
                    aria-label="فلتر تاريخ الطلبات"
                  >
                    {DATE_RANGES.map((range) => (
                      <option key={range.key} value={range.key}>
                        {range.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={exportCsv}
                    className="btn btn-outline btn-sm"
                    disabled={!visibleOrders.length}
                  >
                    <Download size={16} /> تصدير CSV
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto border border-line bg-white">
                <table className="admin-table w-full text-sm min-w-[760px]">
                  <thead>
                    <tr>
                      <th>الطلب</th>
                      <th>العميل</th>
                      <th>الحالة</th>
                      <th>الدفع</th>
                      <th className="text-end">الإجمالي</th>
                      <th>التاريخ</th>
                      <th aria-label="إجراءات" />
                    </tr>
                  </thead>
                  <tbody>
                    {ordersLoading ? (
                      Array.from({ length: 8 }).map((_, index) => (
                        <tr key={`skeleton-${index}`}>
                          <td colSpan={7} className="p-0">
                            <div className="skeleton admin-skeleton-row m-2" />
                          </td>
                        </tr>
                      ))
                    ) : (
                      visibleOrders.map((order) => (
                        <tr key={order.number}>
                          <td className="font-bold" dir="ltr">
                            {order.number}
                          </td>
                          <td>
                            <span className="block">{order.customer.name}</span>
                            <span className="block text-xs text-muted" dir="ltr">
                              {order.customer.phone}
                            </span>
                          </td>
                          <td>
                            <StatusChip status={order.status} />
                          </td>
                          <td>{PAYMENT_STATUS[order.paymentStatus] || order.paymentStatus}</td>
                          <td className="text-end tabular">{money(order.total)}</td>
                          <td className="text-xs text-muted whitespace-nowrap">{formatDate(order.createdAt)}</td>
                          <td className="text-end">
                            <button
                              type="button"
                              onClick={() => void loadOrder(order.number)}
                              className="link-arrow text-sm"
                            >
                              عرض <ChevronLeft size={15} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                {!ordersLoading && !visibleOrders.length ? (
                  <div className="p-8 text-center text-muted">
                    <p>مفيش طلبات في الفلتر ده.</p>
                    <button
                      type="button"
                      className="underline font-bold mt-2"
                      onClick={() => {
                        setOrderFilter("");
                        setOrderSearch("");
                        setOrderRange("all");
                      }}
                    >
                      امسح الفلاتر
                    </button>
                  </div>
                ) : null}
              </div>

              {orderLoading ? (
                <OrderDrawerSkeleton />
              ) : null}

              {selectedOrder ? (
                <OrderDrawer
                  order={selectedOrder}
                  edit={orderEdit}
                  saving={savingOrder}
                  onChange={setOrderEdit}
                  onSave={() => void saveOrder()}
                  onNext={(status) => void saveOrder(status)}
                  onJobStatus={(id, status) => void updateJob(id, status)}
                  onCancel={() => setCancelTarget(selectedOrder.number)}
                  onClose={() => setSelectedOrder(null)}
                />
              ) : null}
            </div>
          ) : null}

          {tab === "print" ? (
            <PrintQueue jobs={printJobs} onJobStatus={(id, status) => void updateJob(id, status)} />
          ) : null}

          {tab === "products" ? (
            <div>
              <h2 className="font-display text-2xl text-ink mb-1">المنتجات</h2>
              <p className="text-sm text-muted mb-5">
                السعر والمخزون بيتحدثوا على الـ API. الإخفاء بدل الحذف.
              </p>
              <div className="overflow-x-auto border border-line bg-white">
                <table className="admin-table w-full text-sm min-w-[820px]">
                  <thead>
                    <tr>
                      <th>المنتج</th>
                      <th>السعر</th>
                      <th>المخزون</th>
                      <th>الحالة</th>
                      <th className="text-end">إجراء</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => {
                      const edits =
                        productEdits[product.id] || {
                          basePrice: String(product.basePrice),
                          stock: product.stock === null ? "" : String(product.stock),
                        };
                      const isPod = product.fulfillment === "pod";
                      const dirty =
                        edits.basePrice !== String(product.basePrice) ||
                        (!isPod &&
                          edits.stock !== (product.stock === null ? "" : String(product.stock)));
                      const stockNumber = product.stock;
                      const lowStock = stockNumber !== null && stockNumber > 0 && stockNumber < 5;
                      const soldOut = stockNumber === 0;
                      return (
                        <tr key={product.id}>
                          <td>
                            <span className="block font-semibold">{product.nameAr}</span>
                            <span className="block text-xs text-muted">{product.category.nameAr}</span>
                          </td>
                          <td>
                            <input
                              className="field min-h-[44px] w-28"
                              inputMode="numeric"
                              aria-label={`سعر ${product.nameAr}`}
                              aria-invalid={productErrors[product.id] ? true : undefined}
                              value={edits.basePrice}
                              onChange={(event) =>
                                setProductEdits((current) => ({
                                  ...current,
                                  [product.id]: { ...edits, basePrice: event.target.value },
                                }))
                              }
                            />
                          </td>
                          <td>
                            <input
                              className="field min-h-[44px] w-24"
                              inputMode="numeric"
                              aria-label={`مخزون ${product.nameAr}`}
                              aria-invalid={productErrors[product.id] ? true : undefined}
                              value={edits.stock}
                              disabled={isPod}
                              placeholder={isPod ? "حسب الطلب" : ""}
                              onChange={(event) =>
                                setProductEdits((current) => ({
                                  ...current,
                                  [product.id]: { ...edits, stock: event.target.value },
                                }))
                              }
                            />
                            {lowStock ? (
                              <span className="block text-xs text-pink-deep mt-1">
                                باقي {stockNumber} قطع — اطلب توريد.
                              </span>
                            ) : null}
                            {productErrors[product.id] ? (
                              <span className="block text-xs text-pink-deep mt-1">
                                {productErrors[product.id]}
                              </span>
                            ) : null}
                          </td>
                          <td>
                            <span className="inline-flex items-center gap-2 flex-wrap">
                              <StatusChip
                                kind="job"
                                status={
                                  !product.active ? "cancelled" : soldOut ? "hold" : "done"
                                }
                              />
                              <span className="text-xs text-muted">
                                {!product.active ? "مخفي" : soldOut ? "نفد" : "متاح"}
                              </span>
                            </span>
                          </td>
                          <td>
                            <div className="flex gap-2 justify-end">
                              {dirty ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => void saveProduct(product)}
                                    className="btn btn-outline btn-sm"
                                  >
                                    حفظ
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => resetProduct(product)}
                                    className="btn btn-ghost btn-sm text-ink"
                                  >
                                    إلغاء
                                  </button>
                                </>
                              ) : null}
                              <button
                                type="button"
                                onClick={() => void toggleProduct(product)}
                                className="btn btn-ghost btn-sm text-ink"
                              >
                                {product.active ? "إخفاء" : "تفعيل"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {!products.length ? (
                  <p className="p-8 text-center text-muted">مفيش منتجات — اربط الكتالوج.</p>
                ) : null}
              </div>
            </div>
          ) : null}

          {tab === "settings" ? (
            <div>
              <h2 className="font-display text-2xl text-ink mb-1">الإعدادات</h2>
              <p className="text-sm text-muted mb-5">
                اسم العلامة والشعار بيجوا من <code dir="ltr">/api/brand</code> وبيتعدلوا من هناك.
              </p>
              <form
                id="admin-settings-form"
                onSubmit={saveSettings}
                className="border border-line bg-paper-2 p-6 sm:p-8 space-y-8 max-w-2xl"
              >
                <fieldset className="space-y-4">
                  <legend className="font-bold text-ink mb-3">العلامة والتواصل</legend>
                  <SettingField
                    label="رقم الهاتف"
                    description="يظهر في الفوتر وصفحة التواصل. سيبه فاضي لإخفائه."
                    value={settings.shopPhone || ""}
                    onChange={(value) => setSettings({ ...settings, shopPhone: value })}
                    ltr
                  />
                  <SettingField
                    label="ساعات العمل"
                    value={settings.hoursAr || ""}
                    onChange={(value) => setSettings({ ...settings, hoursAr: value })}
                  />
                  <div>
                    <label className="block text-xs font-bold text-muted mb-2" htmlFor="admin-pickup">
                      ملاحظة الاستلام
                    </label>
                    <textarea
                      id="admin-pickup"
                      className="field min-h-[90px] resize-y"
                      value={settings.pickupNote || ""}
                      onChange={(event) => setSettings({ ...settings, pickupNote: event.target.value })}
                    />
                  </div>
                </fieldset>

                <fieldset className="space-y-4">
                  <legend className="font-bold text-ink mb-3">الشحن</legend>
                  <SettingField
                    label="حد الشحن المجاني"
                    description="بالمبلغ بالجنيه. الشحن مجاني من الرقم ده وأعلى."
                    value={settings.freeShippingFrom || ""}
                    onChange={(value) => setSettings({ ...settings, freeShippingFrom: value })}
                    ltr
                  />
                </fieldset>

                <fieldset className="space-y-4">
                  <legend className="font-bold text-ink mb-3">الدفع</legend>
                  <SettingField
                    label="رقم إنستاباي"
                    value={settings.instapayNumber || ""}
                    onChange={(value) => setSettings({ ...settings, instapayNumber: value })}
                    ltr
                  />
                  <SettingField
                    label="اسم حساب إنستاباي"
                    value={settings.instapayName || ""}
                    onChange={(value) => setSettings({ ...settings, instapayName: value })}
                  />
                </fieldset>

                <div className="flex items-center gap-3">
                  <button type="submit" className="btn btn-violet" disabled={!settingsDirty}>
                    حفظ الإعدادات
                  </button>
                  {settingsDirty ? (
                    <span className="text-xs font-semibold text-pink-deep">تغييرات غير محفوظة</span>
                  ) : null}
                </div>
              </form>

              {settingsDirty ? (
                <div className="admin-savebar" role="status">
                  <span className="text-sm font-semibold text-ink">تغييرات غير محفوظة</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSettings(savedSettings)}
                      className="btn btn-ghost btn-sm text-ink"
                    >
                      تراجع
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const form = document.querySelector<HTMLFormElement>("#admin-settings-form");
                        form?.requestSubmit();
                      }}
                      className="btn btn-violet btn-sm"
                    >
                      حفظ
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </section>
      </div>

      {cancelTarget ? (
        <ConfirmDialog
          title={`هتلغي الطلب ${cancelTarget}؟`}
          body="العميل هيتلغى إشعاره، والمهمة هتتشال من طابور الطباعة. لا يمكن التراجع."
          confirmLabel="إلغاء الطلب"
          busy={cancelling}
          onCancel={() => setCancelTarget(null)}
          onConfirm={() => void confirmCancel()}
        />
      ) : null}
    </div>
  );
}

function Overview({
  stats,
  onOpenOrder,
  onRetry,
}: {
  stats: AdminStats | null;
  onOpenOrder: (number: string) => void;
  onRetry: () => void;
}) {
  if (!stats) {
    return (
      <div>
        <h2 className="font-display text-2xl text-ink mb-5">نظرة عامة</h2>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="border border-line bg-white p-5">
              <div className="skeleton h-4 w-24 mb-4" />
              <div className="skeleton h-8 w-20" />
            </div>
          ))}
        </div>
        <p className="text-muted">
          مقدرناش نجيب الإحصائيات.{" "}
          <button type="button" onClick={onRetry} className="underline font-bold">
            إعادة المحاولة
          </button>
        </p>
      </div>
    );
  }
  const cards = [
    { label: "طلبات مفتوحة", value: stats.orders.toLocaleString("ar-EG"), icon: ShoppingBag },
    { label: "متوقع تحصيله", value: money(stats.expectedEgp), icon: TrendingUp },
    { label: "المحصّل", value: money(stats.collectedEgp), icon: Check },
    { label: "طابور الطباعة", value: stats.printQueue.toLocaleString("ar-EG"), icon: Printer },
  ];
  return (
    <div>
      <h2 className="font-display text-2xl text-ink mb-5">نظرة عامة</h2>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="border border-line bg-white p-5">
            <card.icon size={20} className="text-violet mb-3" aria-hidden="true" />
            <p className="text-xs text-muted mb-1">{card.label}</p>
            <p className="font-display text-2xl text-ink tabular">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="border border-line bg-white p-5">
          <h3 className="font-bold text-ink mb-4">آخر الطلبات</h3>
          <div className="divide-y divide-line">
            {stats.recent.map((order) => (
              <button
                key={order.number}
                type="button"
                onClick={() => onOpenOrder(order.number)}
                className="w-full min-h-[52px] py-3 flex items-center justify-between gap-3 text-start hover:text-violet"
              >
                <span className="font-semibold" dir="ltr">
                  {order.number}
                </span>
                <StatusChip status={order.status} />
                <span className="tabular">{money(order.total)}</span>
              </button>
            ))}
            {!stats.recent.length ? <p className="text-sm text-muted py-4">مفيش طلبات بعد.</p> : null}
          </div>
        </div>
        <div className="border border-line bg-white p-5">
          <h3 className="font-bold text-ink mb-4">مخزون منخفض</h3>
          <div className="divide-y divide-line">
            {stats.lowStock.map((item) => (
              <div key={item.slug} className="py-3 flex items-center justify-between gap-3">
                <span>{item.nameAr}</span>
                <span className="text-pink-deep font-bold tabular">{item.stock}</span>
              </div>
            ))}
            {!stats.lowStock.length ? <p className="text-sm text-muted py-4">المخزون كويس.</p> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function PrintQueue({
  jobs,
  onJobStatus,
}: {
  jobs: AdminPrintJob[];
  onJobStatus: (id: string, status: string) => void;
}) {
  return (
    <div>
      <h2 className="font-display text-2xl text-ink mb-1">طابور الطباعة</h2>
      <p className="text-sm text-muted mb-5">ابدأ الطباعة أو اقفل المهمة لما تخلص.</p>
      <div className="grid gap-4 xl:grid-cols-3">
        {PRINT_GROUPS.map((group) => {
          const items = jobs.filter((job) => job.status === group.key);
          return (
            <div key={group.key} className="border border-line bg-white">
              <div className="flex items-center justify-between gap-2 border-b border-line bg-paper-2 px-4 py-3">
                <h3 className="font-bold text-ink text-sm">{group.label}</h3>
                <span className="text-xs text-muted tabular">{items.length}</span>
              </div>
              <div className="p-3 grid gap-3">
                {items.map((job) => {
                  const name = specValue(job.spec, "nameAr") || "أمر طباعة";
                  const size = specValue(job.spec, "size");
                  const qty = job.spec?.qty;
                  return (
                    <div key={job.id} className="border border-line p-3">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-bold" dir="ltr">
                          {job.orderNumber}
                        </span>
                        <StatusChip status={job.status} kind="job" />
                      </div>
                      <p className="text-sm">{name}</p>
                      <p className="text-xs text-muted mt-1">
                        {[size, typeof qty === "number" ? `الكمية ${qty}` : ""].filter(Boolean).join(" · ") ||
                          "من غير خيارات"}
                      </p>
                      <div className="flex items-center justify-between gap-2 mt-3">
                        <span className="text-[11px] text-muted">{formatDate(job.updatedAt)}</span>
                        {job.status === "queued" ? (
                          <button
                            type="button"
                            onClick={() => onJobStatus(job.id, "printing")}
                            className="btn btn-outline btn-sm"
                          >
                            ابدأ الطباعة
                          </button>
                        ) : null}
                        {job.status === "printing" ? (
                          <button
                            type="button"
                            onClick={() => onJobStatus(job.id, "done")}
                            className="btn btn-violet btn-sm"
                          >
                            تم
                          </button>
                        ) : null}
                        {job.status === "hold" ? (
                          <button
                            type="button"
                            onClick={() => onJobStatus(job.id, "queued")}
                            className="btn btn-outline btn-sm"
                          >
                            رجّع للانتظار
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
                {!items.length ? (
                  <p className="text-sm text-muted p-4 text-center">
                    {group.key === "done" ? "مفيش مهام منتهية." : "مفيش مهام هنا."}
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
      {!jobs.length ? (
        <p className="mt-4 border border-dashed border-line p-8 text-center text-muted">
          مفيش مهام طباعة دلوقتي — كل حاجة متظبطة.
        </p>
      ) : null}
    </div>
  );
}

function OrderDrawerSkeleton() {
  return (
    <div className="admin-drawer-backdrop" role="presentation">
      <aside className="admin-drawer" aria-busy="true" aria-label="بنجيب تفاصيل الطلب">
        <div className="p-6 space-y-4">
          <div className="skeleton h-7 w-40" />
          <div className="skeleton h-24 w-full" />
          <div className="skeleton h-32 w-full" />
          <div className="skeleton h-20 w-full" />
        </div>
      </aside>
    </div>
  );
}

function OrderDrawer({
  order,
  edit,
  saving,
  onChange,
  onSave,
  onNext,
  onJobStatus,
  onCancel,
  onClose,
}: {
  order: AdminOrder;
  edit: { status: string; paymentStatus: string; note: string };
  saving: boolean;
  onChange: (next: { status: string; paymentStatus: string; note: string }) => void;
  onSave: () => void;
  onNext: (status: string) => void;
  onJobStatus: (id: string, status: string) => void;
  onCancel: () => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closeHandler = useRef(onClose);
  const next = NEXT_STEP[order.status];

  useEffect(() => {
    closeHandler.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        closeHandler.current();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previous?.focus?.();
    };
  }, []);

  return (
    <div
      className="admin-drawer-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="admin-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-drawer-title"
        ref={panelRef}
      >
        <div className="admin-drawer-head">
          <div className="min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h3 id="order-drawer-title" className="font-display text-2xl text-ink" dir="ltr">
                {order.number}
              </h3>
              <StatusChip status={order.status} />
            </div>
            <p className="text-xs text-muted mt-1">آخر تحديث: {formatDate(order.events.at(-1)?.createdAt || "")}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-sm text-ink"
          >
            إغلاق
          </button>
        </div>

        <div className="admin-drawer-body">
          <section className="admin-drawer-card">
            <h4 className="font-bold text-ink mb-2">العميل</h4>
            <p>{order.customer.name}</p>
            <p className="text-sm text-muted">
              <a href={`tel:${order.customer.phone}`} dir="ltr" className="underline">
                {order.customer.phone}
              </a>
            </p>
            {order.customer.email ? (
              <p className="text-sm text-muted" dir="ltr">
                {order.customer.email}
              </p>
            ) : null}
            <p className="text-sm text-muted mt-2">
              {order.address.governorateNameAr || order.address.governorate}
              {order.address.city ? ` · ${order.address.city}` : ""}
            </p>
            {order.address.line ? <p className="text-sm text-muted">{order.address.line}</p> : null}
            <p className="text-xs text-muted mt-2">
              الدفع: {PAYMENT_STATUS[order.paymentStatus] || order.paymentStatus}
            </p>
          </section>

          <section>
            <h4 className="font-bold text-ink mb-2">المنتجات</h4>
            <div className="border border-line bg-white divide-y divide-line">
              {order.items.map((item, index) => {
                const artwork = item.snapshot.artworkPath;
                return (
                  <div key={`${item.nameAr}-${index}`} className="p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-sm">
                          {item.nameAr} × {item.qty}
                        </p>
                        <p className="text-xs text-muted mt-1">
                          {[
                            item.snapshot.size?.labelAr,
                            item.snapshot.color?.labelAr,
                            item.snapshot.text,
                            item.snapshot.lineNote,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "من غير خيارات"}
                        </p>
                      </div>
                      <span className="font-bold tabular whitespace-nowrap">
                        {money(item.unitPrice * item.qty)}
                      </span>
                    </div>
                    <div className="mt-2 text-xs">
                      {artwork ? (
                        <span className="flex items-center gap-3">
                          <a
                            href={artwork}
                            target="_blank"
                            rel="noreferrer"
                            className="underline text-pink-deep font-semibold"
                          >
                            فتح ملف التصميم
                          </a>
                          <a
                            href={artwork}
                            download
                            target="_blank"
                            rel="noreferrer"
                            className="underline text-pink-deep"
                          >
                            تحميل
                          </a>
                        </span>
                      ) : (
                        <span className="text-muted">لا يوجد ملف مرفوع — اطلب من العميل.</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="admin-drawer-card">
            <h4 className="font-bold text-ink mb-3">التسعير</h4>
            <dl className="text-sm space-y-2">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">المجموع الفرعي</dt>
                <dd className="tabular">{money(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">الشحن</dt>
                <dd className="tabular">{money(order.shipping)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">الخصم</dt>
                <dd className="tabular">{money(order.discount)}</dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-line pt-2 font-bold">
                <dt>الإجمالي</dt>
                <dd className="tabular">{money(order.total)}</dd>
              </div>
            </dl>
          </section>

          <details className="admin-drawer-card">
            <summary className="font-bold text-ink cursor-pointer">تعديل الحالة والدفع والملاحظة</summary>
            <div className="grid gap-3 mt-4">
              <div>
                <label className="block text-xs font-bold text-muted mb-2" htmlFor="order-status">
                  حالة الطلب
                </label>
                <select
                  id="order-status"
                  className="field"
                  value={edit.status}
                  onChange={(event) => onChange({ ...edit, status: event.target.value })}
                >
                  {Object.entries(ORDER_STATUS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-muted mb-2" htmlFor="order-payment">
                  حالة الدفع
                </label>
                <select
                  id="order-payment"
                  className="field"
                  value={edit.paymentStatus}
                  onChange={(event) => onChange({ ...edit, paymentStatus: event.target.value })}
                >
                  {Object.entries(PAYMENT_STATUS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-muted mb-2" htmlFor="order-note">
                  ملاحظة داخلية
                </label>
                <textarea
                  id="order-note"
                  className="field min-h-[80px] resize-y"
                  value={edit.note}
                  onChange={(event) => onChange({ ...edit, note: event.target.value })}
                  maxLength={300}
                />
              </div>
              <button type="button" onClick={onSave} disabled={saving} className="btn btn-outline">
                {saving ? "بنحفظ…" : "حفظ التعديلات"}
              </button>
            </div>
          </details>

          {order.jobs.length ? (
            <section>
              <h4 className="font-bold text-ink mb-2">أوامر الطباعة</h4>
              <div className="grid gap-2">
                {order.jobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex flex-wrap items-center justify-between gap-3 border border-line bg-white p-3"
                  >
                    <span className="text-sm">أمر {job.id.slice(0, 8)}</span>
                    <select
                      className="field max-w-[170px] min-h-[44px]"
                      value={job.status}
                      onChange={(event) => onJobStatus(job.id, event.target.value)}
                      aria-label={`حالة أمر الطباعة ${job.id}`}
                    >
                      {Object.entries(JOB_STATUS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section>
            <h4 className="font-bold text-ink mb-3">سجل الحالة</h4>
            <div className="space-y-3">
              {order.events.map((event, index) => (
                <div key={`${event.status}-${index}`} className="text-sm flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-pink-deep mt-2 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">{ORDER_STATUS[event.status] || event.status}</p>
                    {event.note ? <p className="text-xs text-muted">{event.note}</p> : null}
                    <p className="text-xs text-muted">{formatDate(event.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="admin-drawer-actions">
          {order.status === "cancelled" ? (
            <p className="text-sm text-muted">الطلب ملغي — مفيش خطوة تالية.</p>
          ) : next ? (
            <button
              type="button"
              onClick={() => onNext(next.status)}
              disabled={saving}
              className="btn btn-violet flex-1"
            >
              {saving ? "بنحفظ…" : next.label}
            </button>
          ) : (
            <p className="text-sm text-muted">الطلب اتسلّم — مفيش خطوة تالية.</p>
          )}
          <button
            type="button"
            onClick={onCancel}
            disabled={saving || order.status === "cancelled"}
            className="btn btn-ghost text-pink-deep"
          >
            إلغاء الطلب
          </button>
        </div>
      </div>
    </div>
  );
}

function ConfirmDialog({
  title,
  body,
  confirmLabel,
  busy,
  onCancel,
  onConfirm,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onCancel]);

  return (
    <div
      className="admin-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className="admin-modal" role="alertdialog" aria-modal="true" aria-labelledby="admin-confirm-title">
        <h3 id="admin-confirm-title" className="font-display text-xl text-ink mb-2">
          {title}
        </h3>
        <p className="text-sm text-muted leading-relaxed mb-6">{body}</p>
        <div className="flex justify-end gap-3">
          <button ref={cancelRef} type="button" onClick={onCancel} className="btn btn-outline">
            رجوع
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="btn btn-danger"
          >
            {busy ? "بنلغي…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function SettingField({
  label,
  description,
  value,
  onChange,
  ltr = false,
}: {
  label: string;
  description?: string;
  value: string;
  onChange: (value: string) => void;
  ltr?: boolean;
}) {
  const id = `admin-setting-${label.replace(/\s+/g, "-")}`;
  return (
    <div>
      <label className="block text-xs font-bold text-muted mb-2" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="field"
        dir={ltr ? "ltr" : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {description ? <p className="text-xs text-muted mt-2">{description}</p> : null}
    </div>
  );
}

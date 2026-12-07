"use client";
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  Loader2,
  LogOut,
  Package,
  Printer,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingBag,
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

type Tab = "overview" | "orders" | "print" | "products" | "settings";

const TABS: { id: Tab; label: string; icon: typeof ShoppingBag }[] = [
  { id: "overview", label: "نظرة عامة", icon: TrendingUp },
  { id: "orders", label: "الطلبات", icon: ShoppingBag },
  { id: "print", label: "طابور الطباعة", icon: Printer },
  { id: "products", label: "المنتجات", icon: Package },
  { id: "settings", label: "الإعدادات", icon: Settings },
];

export function AdminDashboard() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [login, setLogin] = useState({ email: "", password: "" });
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [orders, setOrders] = useState<AdminOrderSummary[]>([]);
  const [orderFilter, setOrderFilter] = useState("");
  const [printJobs, setPrintJobs] = useState<AdminPrintJob[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [settings, setSettings] = useState<AdminSettingsType>({});
  const [productEdits, setProductEdits] = useState<Record<string, { basePrice: string; stock: string }>>({});

  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderEdit, setOrderEdit] = useState({ status: "", paymentStatus: "", note: "" });
  const [savingOrder, setSavingOrder] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleFailure = useCallback((cause: unknown) => {
    setError(errorMessage(cause));
    if (cause instanceof ApiError && (cause.status === 401 || cause.status === 403)) {
      clearAdminToken();
      setToken(null);
      setUser(null);
    }
  }, []);

  const refreshAll = useCallback(async (accessToken: string, filter: string) => {
    try {
      const [nextStats, nextOrders, nextJobs, nextProducts, nextSettings] = await Promise.all([
        adminStats(accessToken),
        adminOrders(accessToken, filter || undefined),
        adminPrintJobs(accessToken),
        adminProducts(accessToken),
        adminSettings(accessToken),
      ]);
      setStats(nextStats);
      setOrders(nextOrders);
      setPrintJobs(nextJobs);
      setProducts(nextProducts);
      setSettings(nextSettings);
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
    }
  }, [handleFailure]);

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
        await refreshAll(saved, "");
      } catch {
        clearAdminToken();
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
      setError(null);
      await refreshAll(result.token, "");
    } catch (cause) {
      setLoginError(errorMessage(cause));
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

  async function saveOrder(statusOverride?: string) {
    if (!token || !selectedOrder) return;
    setSavingOrder(true);
    setError(null);
    setNotice(null);
    try {
      await patchAdminOrder(token, selectedOrder.number, {
        status: statusOverride || orderEdit.status,
        paymentStatus: orderEdit.paymentStatus,
        note: orderEdit.note.trim() || undefined,
      });
      const [fresh, nextOrders, nextStats] = await Promise.all([
        adminOrder(token, selectedOrder.number),
        adminOrders(token, orderFilter || undefined),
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
      setError("السعر لازم يكون رقم أكبر من صفر.");
      return;
    }
    const stockValue = edits.stock.trim() === "" ? null : Number(edits.stock);
    if (stockValue !== null && (!Number.isFinite(stockValue) || stockValue < 0)) {
      setError("المخزون لازم يكون رقم صحيح غير سالب.");
      return;
    }
    setError(null);
    setNotice(null);
    try {
      const updated = await patchAdminProduct(token, product.id, {
        basePrice: Math.round(price),
        stock: product.fulfillment === "pod" ? null : stockValue,
      });
      setProducts((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setNotice(`تم تحديث ${updated.nameAr}`);
    } catch (cause) {
      handleFailure(cause);
    }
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
      setNotice("تم حفظ الإعدادات");
    } catch (cause) {
      handleFailure(cause);
    }
  }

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
      <div className="container-page py-20">
        <div className="max-w-md mx-auto border border-line bg-paper-2 p-8 sm:p-10">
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
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="section-label mb-2">لوحة الإدارة</p>
          <h1 className="font-display text-3xl sm:text-4xl text-ink">أهلاً {user?.name || "بالفريق"}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError(null);
              setNotice(null);
              void refreshAll(token, orderFilter);
            }}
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

      {error ? (
        <div className="api-notice" role="alert">
          <AlertTriangle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}
      {notice ? (
        <div className="mb-6 flex items-center gap-2 border border-ok bg-white px-4 py-3 text-sm text-ok" role="status">
          <Check size={17} /> {notice}
        </div>
      ) : null}

      <div className="grid lg:grid-cols-[210px_1fr] gap-8 items-start">
        <aside className="border border-line bg-paper-2 p-2 lg:sticky lg:top-28">
          <nav className="grid gap-1" aria-label="أقسام الإدارة">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-current={tab === item.id ? "page" : undefined}
                className={`min-h-[44px] flex items-center gap-3 px-3 text-sm font-semibold text-start transition-colors ${
                  tab === item.id ? "bg-ink text-paper" : "text-ink hover:bg-violet-soft"
                }`}
              >
                <item.icon size={17} />
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <section className="min-w-0">
          {tab === "overview" ? (
            <Overview stats={stats} onOpenOrder={(number) => {
              setTab("orders");
              void loadOrder(number);
            }} />
          ) : null}

          {tab === "orders" ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h2 className="font-display text-2xl text-ink">الطلبات</h2>
                <select
                  className="field max-w-[220px]"
                  value={orderFilter}
                  onChange={(event) => {
                    const value = event.target.value;
                    setOrderFilter(value);
                    if (token) {
                      setLoading(true);
                      setError(null);
                      void refreshAll(token, value);
                    }
                  }}
                  aria-label="فلتر حالة الطلب"
                >
                  <option value="">كل الحالات</option>
                  {Object.entries(ORDER_STATUS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto border border-line bg-white">
                <table className="w-full text-sm min-w-[720px]">
                  <thead className="bg-paper-2 text-muted">
                    <tr>
                      <th className="text-start p-3 font-semibold">الطلب</th>
                      <th className="text-start p-3 font-semibold">العميل</th>
                      <th className="text-start p-3 font-semibold">الحالة</th>
                      <th className="text-start p-3 font-semibold">الدفع</th>
                      <th className="text-start p-3 font-semibold">الإجمالي</th>
                      <th className="p-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {orders.map((order) => (
                      <tr key={order.number} className="hover:bg-paper-2">
                        <td className="p-3 font-bold" dir="ltr">{order.number}</td>
                        <td className="p-3">
                          <span className="block">{order.customer.name}</span>
                          <span className="block text-xs text-muted" dir="ltr">{order.customer.phone}</span>
                        </td>
                        <td className="p-3">{ORDER_STATUS[order.status] || order.status}</td>
                        <td className="p-3">{PAYMENT_STATUS[order.paymentStatus] || order.paymentStatus}</td>
                        <td className="p-3 tabular">{formatPrice(order.total)}</td>
                        <td className="p-3 text-end">
                          <button type="button" onClick={() => void loadOrder(order.number)} className="link-arrow text-sm">
                            عرض <ChevronLeft size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!orders.length ? <p className="p-8 text-center text-muted">مفيش طلبات في الفلتر ده.</p> : null}
              </div>

              {orderLoading ? <p className="mt-8 text-muted">بنجيب تفاصيل الطلب…</p> : null}
              {selectedOrder ? (
                <OrderPanel
                  order={selectedOrder}
                  edit={orderEdit}
                  saving={savingOrder}
                  onChange={setOrderEdit}
                  onSave={() => void saveOrder()}
                  onConfirm={() => void saveOrder("confirmed")}
                  onJobStatus={(id, status) => void updateJob(id, status)}
                  onClose={() => setSelectedOrder(null)}
                />
              ) : null}
            </div>
          ) : null}

          {tab === "print" ? (
            <div>
              <h2 className="font-display text-2xl text-ink mb-5">طابور الطباعة</h2>
              <div className="grid gap-3">
                {printJobs.map((job) => (
                  <div key={job.id} className="border border-line bg-white p-4 flex flex-wrap items-center gap-4 justify-between">
                    <div>
                      <p className="font-bold text-ink" dir="ltr">{job.orderNumber}</p>
                      <p className="text-xs text-muted mt-1">
                        {typeof job.spec.nameAr === "string" ? job.spec.nameAr : "أمر طباعة"}
                        {typeof job.spec.size === "string" ? ` · ${job.spec.size}` : ""}
                      </p>
                    </div>
                    <select
                      className="field max-w-[180px]"
                      value={job.status}
                      onChange={(event) => void updateJob(job.id, event.target.value)}
                      aria-label={`حالة طباعة ${job.orderNumber}`}
                    >
                      {Object.entries(JOB_STATUS).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </div>
                ))}
                {!printJobs.length ? <p className="text-muted border border-dashed border-line p-8 text-center">طابور الطباعة فاضي.</p> : null}
              </div>
            </div>
          ) : null}

          {tab === "products" ? (
            <div>
              <h2 className="font-display text-2xl text-ink mb-5">المنتجات</h2>
              <div className="overflow-x-auto border border-line bg-white">
                <table className="w-full text-sm min-w-[760px]">
                  <thead className="bg-paper-2 text-muted">
                    <tr>
                      <th className="text-start p-3 font-semibold">المنتج</th>
                      <th className="text-start p-3 font-semibold">السعر</th>
                      <th className="text-start p-3 font-semibold">المخزون</th>
                      <th className="text-start p-3 font-semibold">الحالة</th>
                      <th className="p-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {products.map((product) => {
                      const edits = productEdits[product.id] || {
                        basePrice: String(product.basePrice),
                        stock: product.stock === null ? "" : String(product.stock),
                      };
                      return (
                        <tr key={product.id}>
                          <td className="p-3">
                            <span className="block font-semibold">{product.nameAr}</span>
                            <span className="block text-xs text-muted">{product.category.nameAr}</span>
                          </td>
                          <td className="p-3">
                            <input
                              className="field min-h-[44px] w-28"
                              inputMode="numeric"
                              value={edits.basePrice}
                              onChange={(event) =>
                                setProductEdits((current) => ({
                                  ...current,
                                  [product.id]: { ...edits, basePrice: event.target.value },
                                }))
                              }
                              aria-label={`سعر ${product.nameAr}`}
                            />
                          </td>
                          <td className="p-3">
                            <input
                              className="field min-h-[44px] w-24"
                              inputMode="numeric"
                              value={edits.stock}
                              disabled={product.fulfillment === "pod"}
                              placeholder={product.fulfillment === "pod" ? "حسب الطلب" : ""}
                              onChange={(event) =>
                                setProductEdits((current) => ({
                                  ...current,
                                  [product.id]: { ...edits, stock: event.target.value },
                                }))
                              }
                              aria-label={`مخزون ${product.nameAr}`}
                            />
                          </td>
                          <td className="p-3">
                            <span className={product.active ? "text-ok font-semibold" : "text-pink-deep font-semibold"}>
                              {product.active ? "ظاهر" : "مخفي"}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="flex gap-2 justify-end">
                              <button type="button" onClick={() => void saveProduct(product)} className="btn btn-outline btn-sm">
                                حفظ
                              </button>
                              <button type="button" onClick={() => void toggleProduct(product)} className="btn btn-ghost btn-sm text-ink">
                                {product.active ? "إخفاء" : "تفعيل"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {tab === "settings" ? (
            <div>
              <h2 className="font-display text-2xl text-ink mb-5">الإعدادات</h2>
              <form onSubmit={saveSettings} className="border border-line bg-paper-2 p-6 sm:p-8 space-y-4 max-w-2xl">
                <SettingField label="رقم إنستاباي" value={settings.instapayNumber || ""} onChange={(value) => setSettings({ ...settings, instapayNumber: value })} ltr />
                <SettingField label="اسم حساب إنستاباي" value={settings.instapayName || ""} onChange={(value) => setSettings({ ...settings, instapayName: value })} />
                <SettingField label="رقم الهاتف" value={settings.shopPhone || ""} onChange={(value) => setSettings({ ...settings, shopPhone: value })} ltr />
                <SettingField label="ساعات العمل" value={settings.hoursAr || ""} onChange={(value) => setSettings({ ...settings, hoursAr: value })} />
                <SettingField label="حد الشحن المجاني" value={settings.freeShippingFrom || ""} onChange={(value) => setSettings({ ...settings, freeShippingFrom: value })} ltr />
                <div>
                  <label className="block text-xs font-bold text-muted mb-2" htmlFor="admin-pickup">ملاحظة الاستلام</label>
                  <textarea
                    id="admin-pickup"
                    className="field min-h-[90px] resize-y"
                    value={settings.pickupNote || ""}
                    onChange={(event) => setSettings({ ...settings, pickupNote: event.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-violet">حفظ الإعدادات</button>
              </form>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}

function Overview({
  stats,
  onOpenOrder,
}: {
  stats: AdminStats | null;
  onOpenOrder: (number: string) => void;
}) {
  if (!stats) return <p className="text-muted">بنحمّل الإحصائيات…</p>;
  const cards = [
    { label: "طلبات مفتوحة", value: stats.orders.toLocaleString("ar-EG"), icon: ShoppingBag },
    { label: "متوقع تحصيله", value: formatPrice(stats.expectedEgp), icon: TrendingUp },
    { label: "المحصّل", value: formatPrice(stats.collectedEgp), icon: Check },
    { label: "طابور الطباعة", value: stats.printQueue.toLocaleString("ar-EG"), icon: Printer },
  ];
  return (
    <div>
      <h2 className="font-display text-2xl text-ink mb-5">نظرة عامة</h2>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="border border-line bg-white p-5">
            <card.icon size={20} className="text-violet mb-3" />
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
                <span className="font-semibold" dir="ltr">{order.number}</span>
                <span className="text-xs text-muted">{ORDER_STATUS[order.status] || order.status}</span>
                <span className="tabular">{formatPrice(order.total)}</span>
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

function OrderPanel({
  order,
  edit,
  saving,
  onChange,
  onSave,
  onConfirm,
  onJobStatus,
  onClose,
}: {
  order: AdminOrder;
  edit: { status: string; paymentStatus: string; note: string };
  saving: boolean;
  onChange: (next: { status: string; paymentStatus: string; note: string }) => void;
  onSave: () => void;
  onConfirm: () => void;
  onJobStatus: (id: string, status: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="mt-8 border border-line bg-paper-2 p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h3 className="font-display text-2xl text-ink" dir="ltr">{order.number}</h3>
        <button type="button" onClick={onClose} className="btn btn-ghost btn-sm text-ink">إغلاق</button>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <div className="border border-line bg-white p-4">
          <h4 className="font-bold text-ink mb-2">العميل</h4>
          <p className="text-sm">{order.customer.name}</p>
          <p className="text-sm text-muted" dir="ltr">{order.customer.phone}</p>
          {order.customer.email ? <p className="text-sm text-muted" dir="ltr">{order.customer.email}</p> : null}
        </div>
        <div className="border border-line bg-white p-4">
          <h4 className="font-bold text-ink mb-2">التوصيل</h4>
          <p className="text-sm">{order.address.governorateNameAr || order.address.governorate}</p>
          {order.address.city ? <p className="text-sm text-muted">{order.address.city}</p> : null}
          {order.address.line ? <p className="text-sm text-muted">{order.address.line}</p> : null}
        </div>
      </div>

      <div className="border border-line bg-white mb-6">
        <div className="divide-y divide-line">
          {order.items.map((item, index) => (
            <div key={`${item.nameAr}-${index}`} className="p-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{item.nameAr} × {item.qty}</p>
                <p className="text-xs text-muted mt-1">
                  {item.snapshot.size?.labelAr || ""}
                  {item.snapshot.color ? ` · ${item.snapshot.color.labelAr}` : ""}
                  {item.snapshot.text ? ` · ${item.snapshot.text}` : ""}
                  {item.snapshot.lineNote ? ` · ${item.snapshot.lineNote}` : ""}
                </p>
                {item.snapshot.artworkPath ? (
                  <a href={item.snapshot.artworkPath} target="_blank" rel="noreferrer" className="text-xs text-pink-deep underline mt-1 inline-block">
                    ملف الطباعة
                  </a>
                ) : null}
              </div>
              <span className="font-bold tabular">{formatPrice(item.unitPrice * item.qty)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-[1fr_1fr_auto] gap-3 items-end mb-5">
        <div>
          <label className="block text-xs font-bold text-muted mb-2" htmlFor="order-status">حالة الطلب</label>
          <select
            id="order-status"
            className="field"
            value={edit.status}
            onChange={(event) => onChange({ ...edit, status: event.target.value })}
          >
            {Object.entries(ORDER_STATUS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-muted mb-2" htmlFor="order-payment">حالة الدفع</label>
          <select
            id="order-payment"
            className="field"
            value={edit.paymentStatus}
            onChange={(event) => onChange({ ...edit, paymentStatus: event.target.value })}
          >
            {Object.entries(PAYMENT_STATUS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <button type="button" onClick={onSave} disabled={saving} className="btn btn-violet">
          {saving ? "بنحفظ…" : "حفظ"}
        </button>
      </div>

      {order.status === "new" ? (
        <button type="button" onClick={onConfirm} disabled={saving} className="btn btn-gold mb-5">
          <Check size={17} /> تأكيد الطلب
        </button>
      ) : null}

      <div className="mb-5">
        <label className="block text-xs font-bold text-muted mb-2" htmlFor="order-note">ملاحظة داخلية</label>
        <textarea
          id="order-note"
          className="field min-h-[80px] resize-y"
          value={edit.note}
          onChange={(event) => onChange({ ...edit, note: event.target.value })}
          maxLength={300}
        />
      </div>

      {order.jobs.length ? (
        <div className="border-t border-line pt-5">
          <h4 className="font-bold text-ink mb-3">أوامر الطباعة</h4>
          <div className="grid gap-2">
            {order.jobs.map((job) => (
              <div key={job.id} className="flex flex-wrap items-center justify-between gap-3 border border-line bg-white p-3">
                <span className="text-sm">أمر {job.id.slice(0, 8)}</span>
                <select
                  className="field max-w-[170px] min-h-[44px]"
                  value={job.status}
                  onChange={(event) => onJobStatus(job.id, event.target.value)}
                  aria-label={`حالة أمر الطباعة ${job.id}`}
                >
                  {Object.entries(JOB_STATUS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="border-t border-line mt-5 pt-5">
        <h4 className="font-bold text-ink mb-3">سجل الحالة</h4>
        <div className="space-y-2">
          {order.events.map((event, index) => (
            <div key={`${event.status}-${index}`} className="text-sm flex items-start gap-2">
              <span className="w-2 h-2 rounded-full bg-pink-deep mt-2 shrink-0" />
              <div>
                <p className="font-semibold">{ORDER_STATUS[event.status] || event.status}</p>
                {event.note ? <p className="text-xs text-muted">{event.note}</p> : null}
                <p className="text-xs text-muted">{new Date(event.createdAt).toLocaleString("ar-EG")}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SettingField({
  label,
  value,
  onChange,
  ltr = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  ltr?: boolean;
}) {
  const id = `admin-setting-${label.replace(/\s+/g, "-")}`;
  return (
    <div>
      <label className="block text-xs font-bold text-muted mb-2" htmlFor={id}>{label}</label>
      <input
        id={id}
        className="field"
        dir={ltr ? "ltr" : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

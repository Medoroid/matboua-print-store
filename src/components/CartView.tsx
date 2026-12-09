"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useCart } from "@/lib/cart";
import {
  ApiError,
  assetUrl,
  checkout,
  errorMessage,
  formatPrice,
  getQuote,
  type Brand,
  type Order,
  type Quote,
  type Shipping,
} from "@/lib/api";
import { ProductVisual } from "./Visuals";
import { ApiNotice, EmptyState } from "./States";

type FormState = {
  name: string;
  phone: string;
  email: string;
  city: string;
  line: string;
  note: string;
  instapayRef: string;
};

const initialForm: FormState = {
  name: "",
  phone: "",
  email: "",
  city: "",
  line: "",
  note: "",
  instapayRef: "",
};

export function CartView({
  shipping,
  shippingError,
  brand,
}: {
  shipping: Shipping | null;
  shippingError: string | null;
  brand: Brand | null;
}) {
  const { cart, loading, error: cartError, updateQty, remove, reset, refresh, expire, notice } = useCart();
  const [governorate, setGovernorate] = useState(shipping?.governorates[0]?.code || "");
  const [coupon, setCoupon] = useState("");
  const [couponQuery, setCouponQuery] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(initialForm);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string> | null>(null);
  const [order, setOrder] = useState<Order | null>(null);

  const currency = brand?.currencyLabel || cart?.currency || "ج.م";
  const cartKey = cart?.id;
  const cartVersion = cart?.items.map((item) => `${item.id}:${item.qty}`).join("|") || "";
  // A quote belongs to the cart it was requested for; ignore it once the cart is
  // emptied or replaced instead of showing stale totals.
  const activeQuote = cartKey && cartVersion ? quote : null;

  // Wait for a pause in typing before asking the server for a new quote, so a
  // coupon typed character by character does not fire a request per keystroke.
  useEffect(() => {
    const next = coupon.trim();
    if (next === couponQuery) return;
    const timer = window.setTimeout(() => setCouponQuery(next), 500);
    return () => window.clearTimeout(timer);
  }, [coupon, couponQuery]);

  useEffect(() => {
    if (!cartKey || !cartVersion) return;
    let active = true;
    const controller = new AbortController();
    void (async () => {
      setQuoteLoading(true);
      setQuoteError(null);
      try {
        const result = await getQuote(
          cartKey,
          governorate || undefined,
          couponQuery || undefined,
          { signal: controller.signal },
        );
        if (active) setQuote(result);
      } catch (cause) {
        if (!active) return;
        if (cause instanceof Error && cause.name === "AbortError") return;
        setQuote(null);
        // The server cart is gone (ephemeral store or an expired cart). Drop the
        // stale client copy before showing anything else: a total and an active
        // confirm button for a cart the server does not have is misleading.
        if (cause instanceof ApiError && cause.status === 404) {
          setQuoteError(null);
          void expire();
          return;
        }
        setQuoteError(errorMessage(cause));
      } finally {
        if (active) setQuoteLoading(false);
      }
    })();
    return () => {
      active = false;
      controller.abort();
    };
  }, [cartKey, cartVersion, governorate, couponQuery, expire]);

  const updateField = (key: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  if (loading) {
    return (
      <div className="py-16 text-center text-muted" role="status" aria-live="polite">
        <Loader2 size={26} className="mx-auto mb-4 animate-spin text-violet" />
        بنحمّل السلة من الـ API…
      </div>
    );
  }

  if (order) {
    return (
      <div className="py-6">
        <div className="empty-state bg-paper-2 border-line">
          <span className="stamp text-pink-deep border-pink-deep mb-6">
            <Check size={14} /> تم استلام الطلب
          </span>
          <h2 className="font-display text-3xl sm:text-5xl text-ink mb-4">
            شكرًا {order.customer.name}
          </h2>
          <p className="text-muted leading-relaxed mb-6 max-w-lg mx-auto">
            رقم طلبك <strong className="text-ink tabular" dir="ltr">{order.number}</strong> وصل للورشة.
            هنتواصل معاك على {order.customer.phone} للتأكيد.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mb-6">
            {order.viewToken ? (
              <Link href={`/order/${order.viewToken}`} className="btn btn-violet">
                عرض تفاصيل الطلب <ArrowLeft size={17} />
              </Link>
            ) : null}
            <Link href="/orders/track" className="btn btn-outline">
              تتبّع الطلب <ArrowLeft size={17} />
            </Link>
          </div>
          <p className="text-sm text-muted">الإجمالي: {formatPrice(order.total, order.currency)}</p>
        </div>
      </div>
    );
  }

  if (!cart) {
    // No stored cart is the normal state for a first visit. Only show an error
    // when the server actually failed or a previous cart expired.
    if (!notice && !cartError) {
      return (
        <div className="py-10">
          {shippingError ? <ApiNotice message={shippingError} /> : null}
          <EmptyState
            title="سلتك فاضية"
            description="ابدأ باختيار منتج من الكتالوج أو ارفع تصميمك من صفحة الطباعة حسب الطلب."
            href="/products"
            label="تصفح المنتجات"
          />
        </div>
      );
    }
    return (
      <div className="py-10">
        <div className="empty-state">
          <h2 className="font-display text-2xl font-extrabold text-ink mb-3">
            {notice ? "انتهت السلة السابقة" : "تعذّر تحميل السلة"}
          </h2>
          <p className="text-muted mb-6 max-w-md mx-auto">
            {notice || cartError || "خدمة المتجر مش متاحة دلوقتي. جرّب تاني بعد لحظات."}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => void refresh()} className="btn-primary inline-flex">
              إعادة المحاولة
            </button>
            <Link href="/products" className="btn btn-outline">
              تصفح المنتجات
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    if (notice) {
      return (
        <div className="py-8">
          <div className="empty-state">
            <h2 className="font-display text-2xl font-extrabold text-ink mb-3">
              انتهت السلة السابقة
            </h2>
            <p className="text-muted mb-6 max-w-lg mx-auto">{notice}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => void refresh()} className="btn btn-gold">
                إعادة المحاولة
              </button>
              <Link href="/products" className="btn btn-outline">
                ابدأ سلة جديدة
                <ArrowLeft size={17} />
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className="py-10">
        {shippingError ? <ApiNotice message={shippingError} /> : null}
        <EmptyState
          title="سلتك فاضية"
          description="ابدأ باختيار منتج من الكتالوج أو ارفع تصميمك من صفحة الطباعة حسب الطلب."
          href="/products"
          label="تصفح المنتجات"
        />
      </div>
    );
  }

  const payments = (brand?.payments || [{ code: "cod", labelAr: "الدفع عند الاستلام" }]).filter(
    (payment) => payment.code !== "instapay" || brand?.instapay?.ready,
  );
  const unavailableCount = cart.items.filter((item) => !item.available).length;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!cart || !governorate) {
      setCheckoutError("اختر المحافظة أولًا عشان نحسب الشحن.");
      return;
    }
    setSubmitting(true);
    setCheckoutError(null);
    setFieldErrors(null);
    try {
      const created = await checkout({
        cartId: cart.id,
        customer: { name: form.name, phone: form.phone, email: form.email || undefined },
        address: { governorate, city: form.city, line: form.line },
        paymentMethod,
        instapayRef: paymentMethod === "instapay" ? form.instapayRef || undefined : undefined,
        coupon: coupon.trim() || undefined,
        note: form.note || undefined,
      });
      // Only a real 2xx response clears the cart and shows success.
      setOrder(created);
      await reset();
    } catch (cause) {
      setCheckoutError(errorMessage(cause));
      if (cause instanceof ApiError && cause.fields) setFieldErrors(cause.fields);
    } finally {
      setSubmitting(false);
    }
  }

  const notices = [notice, cartError, shippingError, quoteError].filter(Boolean);

  return (
    <div>
      {notices.length ? <ApiNotice message={notices.join("، ")} /> : null}

      <div className="grid lg:grid-cols-3 gap-10 lg:gap-12">
        <div className="lg:col-span-2 space-y-6">
          {cart.items.map((item) => {
            const snapshot = item.snapshot;
            return (
            <article key={item.id} className="flex gap-5 pb-6 border-b border-line">
              <div className="relative w-24 sm:w-32 aspect-[4/5] bg-paper-2 shrink-0 overflow-hidden">
                <ProductVisual mark={item.visual?.mark} accent={item.visual?.accent} brand={brand} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between gap-4">
                  <div>
                    <Link
                      href={`/product/${item.productSlug}`}
                      className="font-display font-bold text-lg text-ink hover:text-violet transition-colors"
                    >
                      {item.nameAr}
                    </Link>
                    <div className="text-sm text-muted mt-1 space-y-0.5">
                      {snapshot?.size ? <p>{snapshot.size.labelAr}</p> : null}
                      {snapshot?.color ? <p>{snapshot.color.labelAr}</p> : null}
                      {snapshot?.extras?.length ? (
                        <p>{snapshot.extras.map((extra) => extra.labelAr).join("، ")}</p>
                      ) : null}
                      {snapshot?.text ? <p>الطباعة: {snapshot.text}</p> : null}
                      {snapshot?.font ? <p>الخط: {snapshot.font.labelAr}</p> : null}
                      {snapshot?.lineNote ? <p>ملاحظة: {snapshot.lineNote}</p> : null}
                      {snapshot?.artworkPath ? (
                        <a
                          href={assetUrl(snapshot.artworkPath)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-pink-deep underline underline-offset-2"
                        >
                          معاينة الملف
                        </a>
                      ) : null}
                      {!item.available && item.reason ? (
                        <p className="text-pink-deep font-semibold">{item.reason}</p>
                      ) : null}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void remove(item.id).catch(() => undefined)}
                    className="icon-btn text-muted hover:text-pink-deep"
                    aria-label={`حذف ${item.nameAr}`}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <div className="flex items-center justify-between mt-5 gap-4 flex-wrap">
                  <div className="flex items-center border border-line bg-white min-h-[44px]">
                    <button
                      type="button"
                      onClick={() => void updateQty(item.id, Math.max(1, item.qty - 1)).catch(() => undefined)}
                      className="icon-btn"
                      aria-label="تقليل الكمية"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="px-3 font-bold tabular min-w-[40px] text-center">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => void updateQty(item.id, Math.min(20, item.qty + 1)).catch(() => undefined)}
                      className="icon-btn"
                      aria-label="زيادة الكمية"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <span className="font-bold text-ink tabular">
                    {item.available ? formatPrice(item.lineTotal, cart.currency) : "—"}
                  </span>
                </div>
              </div>
            </article>
            );
          })}
        </div>

        <aside className="bg-paper-2 border border-line p-6 sm:p-8 h-fit lg:sticky lg:top-28">
          <h2 className="font-display text-xl text-ink mb-6">ملخص الطلب</h2>
          <div className="space-y-3 text-[15px] mb-5 pb-5 border-b border-line">
            <div className="flex justify-between gap-4">
              <span className="text-muted">المجموع الفرعي</span>
              <span className="font-semibold tabular">
                {formatPrice(activeQuote?.subtotal ?? cart.subtotal, cart.currency)}
              </span>
            </div>
            {activeQuote?.discount ? (
              <div className="flex justify-between gap-4">
                <span className="text-muted">الخصم {activeQuote.coupon ? `(${activeQuote.coupon})` : ""}</span>
                <span className="font-semibold text-pink-deep tabular">
                  -{formatPrice(activeQuote.discount, cart.currency)}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between gap-4">
              <span className="text-muted">الشحن</span>
              <span className="font-semibold">
                {quoteLoading
                  ? "جارٍ الحساب…"
                  : activeQuote?.shipping === null || !activeQuote
                    ? "اختر المحافظة"
                    : activeQuote.zone?.free
                      ? "مجاني"
                      : formatPrice(activeQuote.shipping, cart.currency)}
              </span>
            </div>
            {activeQuote?.zone?.etaAr ? (
              <p className="text-xs text-muted">موعد التوصيل: {activeQuote.zone.etaAr}</p>
            ) : null}
          </div>

          <div className="flex justify-between text-lg font-extrabold font-display mb-5">
            <span>الإجمالي</span>
            <span className="tabular">
              {activeQuote ? formatPrice(activeQuote.total, cart.currency) : quoteError ? "—" : formatPrice(cart.subtotal, cart.currency)}
            </span>
          </div>

          {shipping?.freeFrom ? (
            <p className="text-xs text-muted mb-5">
              الشحن مجاني من {formatPrice(shipping.freeFrom, currency)}
              {activeQuote?.zone?.free ? " — الطلب مؤهل الآن" : ""}
            </p>
          ) : null}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-muted mb-2" htmlFor="checkout-name">
                الاسم بالكامل *
              </label>
              <input
                id="checkout-name"
                required
                minLength={2}
                className="field"
                placeholder="الاسم بالكامل"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
              />
              {fieldErrors?.["customer.name"] ? (
                <span className="text-xs text-pink-deep">{fieldErrors["customer.name"]}</span>
              ) : null}
            </div>
            <div>
              <label className="block text-xs font-bold text-muted mb-2" htmlFor="checkout-phone">
                رقم الموبايل *
              </label>
              <input
                id="checkout-phone"
                required
                dir="ltr"
                pattern="01[0125][0-9]{8}"
                title="رقم موبايل مصري صحيح"
                className="field"
                placeholder="01xxxxxxxxx"
                value={form.phone}
                onChange={(event) => updateField("phone", event.target.value)}
              />
              {fieldErrors?.["customer.phone"] ? (
                <span className="text-xs text-pink-deep">{fieldErrors["customer.phone"]}</span>
              ) : null}
            </div>
            <div>
              <label className="block text-xs font-bold text-muted mb-2" htmlFor="checkout-email">
                البريد الإلكتروني (اختياري)
              </label>
              <input
                id="checkout-email"
                className="field"
                type="email"
                dir="ltr"
                placeholder="name@example.com"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-muted mb-2" htmlFor="checkout-gov">
                المحافظة *
              </label>
              <select
                id="checkout-gov"
                className="field"
                value={governorate}
                onChange={(event) => setGovernorate(event.target.value)}
                required
                disabled={!shipping}
              >
                {!shipping ? <option value="">الشحن غير متاح حاليًا</option> : null}
                {shipping?.governorates.map((zone) => (
                  <option key={zone.code} value={zone.code}>
                    {zone.nameAr} — {formatPrice(zone.fee, currency)}
                  </option>
                ))}
              </select>
              {fieldErrors?.["address.governorate"] ? (
                <span className="text-xs text-pink-deep">{fieldErrors["address.governorate"]}</span>
              ) : null}
            </div>
            <div>
              <label className="block text-xs font-bold text-muted mb-2" htmlFor="checkout-city">
                المدينة *
              </label>
              <input
                id="checkout-city"
                required
                minLength={2}
                className="field"
                placeholder="مثال: مدينة نصر"
                value={form.city}
                onChange={(event) => updateField("city", event.target.value)}
              />
              {fieldErrors?.["address.city"] ? (
                <span className="text-xs text-pink-deep">{fieldErrors["address.city"]}</span>
              ) : null}
            </div>
            <div>
              <label className="block text-xs font-bold text-muted mb-2" htmlFor="checkout-line">
                العنوان بالتفصيل *
              </label>
              <textarea
                id="checkout-line"
                required
                minLength={6}
                className="field min-h-[80px] resize-y"
                placeholder="الشارع، رقم العمارة، أقرب معلم"
                value={form.line}
                onChange={(event) => updateField("line", event.target.value)}
              />
              {fieldErrors?.["address.line"] ? (
                <span className="text-xs text-pink-deep">{fieldErrors["address.line"]}</span>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-bold text-muted mb-2" htmlFor="checkout-coupon">
                كوبون الخصم (اختياري)
              </label>
              <input
                id="checkout-coupon"
                className="field"
                dir="ltr"
                placeholder="GALAXY10"
                value={coupon}
                onChange={(event) => {
                  setCoupon(event.target.value);
                  setQuoteError(null);
                }}
              />
            </div>

            {payments.length > 1 ? (
              <div>
                <label className="block text-xs font-bold text-muted mb-2" htmlFor="checkout-payment">
                  طريقة الدفع
                </label>
                <select
                  id="checkout-payment"
                  className="field"
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                >
                  {payments.map((payment) => (
                    <option key={payment.code} value={payment.code}>
                      {payment.labelAr}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <p className="text-sm text-muted">الدفع عند الاستلام</p>
            )}

            {paymentMethod === "instapay" ? (
              <div>
                {brand?.instapay?.number ? (
                  <p className="text-xs text-muted mb-2" dir="ltr">
                    رقم إنستاباي: {brand.instapay.number}
                  </p>
                ) : null}
                <label className="block text-xs font-bold text-muted mb-2" htmlFor="checkout-ref">
                  رقم مرجع التحويل *
                </label>
                <input
                  id="checkout-ref"
                  required
                  className="field"
                  dir="ltr"
                  placeholder="رقم المرجع"
                  value={form.instapayRef}
                  onChange={(event) => updateField("instapayRef", event.target.value)}
                />
              </div>
            ) : null}

            <div>
              <label className="block text-xs font-bold text-muted mb-2" htmlFor="checkout-note">
                ملاحظة على الطلب (اختياري)
              </label>
              <textarea
                id="checkout-note"
                className="field min-h-[70px] resize-y"
                value={form.note}
                onChange={(event) => updateField("note", event.target.value)}
                placeholder="أي تفصيل مهم للطباعة"
              />
            </div>

            {checkoutError ? (
              <div className="api-notice" role="alert">
                <AlertTriangle size={18} className="shrink-0" />
                <span>{checkoutError}</span>
              </div>
            ) : null}

            {unavailableCount > 0 ? (
              <div className="api-notice" role="status">
                <AlertTriangle size={18} className="shrink-0" />
                <span>
                  فيه {unavailableCount === 1 ? "منتج" : `${unavailableCount} منتجات`} غير متاح حاليًا. احذفه من السلة عشان تكمل الطلب.
                </span>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting || !governorate || !activeQuote || Boolean(quoteError) || unavailableCount > 0}
              className="btn btn-violet btn-block"
            >
              {submitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> جارٍ تأكيد الطلب…
                </>
              ) : (
                <>
                  <ShoppingBag size={18} /> تأكيد الطلب
                </>
              )}
            </button>
            <p className="text-xs text-muted text-center leading-relaxed">
              الأسعار والمخزون والشحن بيتأكدوا من الـ API قبل إنشاء الطلب.
            </p>
          </form>
        </aside>
      </div>
    </div>
  );
}

"use client";
import Link from "next/link";
import { useState, type ChangeEvent } from "react";
import {
  Check,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Upload,
} from "lucide-react";
import { useCart } from "@/lib/cart";
import {
  assetUrl,
  errorMessage,
  formatPrice,
  uploadArtwork,
  type Brand,
  type CartSelection,
  type Product,
  type Upload as UploadResult,
} from "@/lib/api";
import { ProductVisual } from "./Visuals";

export function ProductPurchase({ product, brand }: { product: Product; brand: Brand | null }) {
  const { add, loading: cartLoading } = useCart();
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState(product.options.sizes[0]?.code || "");
  const [color, setColor] = useState(product.options.colors[0]?.code || "");
  const [extras, setExtras] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [font, setFont] = useState(product.options.fonts[0]?.code || "");
  const [lineNote, setLineNote] = useState("");
  const [artwork, setArtwork] = useState<UploadResult | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  const mode = product.options.printMode;
  const showText = mode === "text" || mode === "either";
  const showUpload = mode === "upload" || mode === "either";
  const hasText = text.trim().length > 0;
  const hasArtwork = Boolean(artwork);
  const missingCustomization =
    mode === "upload" ? !hasArtwork
      : mode === "text" ? !hasText
        : mode === "either" ? !hasArtwork && !hasText
          : false;
  const textTooLong = hasText && product.options.textMax > 0 && text.trim().length > product.options.textMax;
  const canAdd = product.inStock && !pending && !uploading && !missingCustomization && !textTooLong;

  const estimated =
    product.basePrice +
    (product.options.sizes.find((option) => option.code === size)?.price || 0) +
    (product.options.colors.find((option) => option.code === color)?.price || 0) +
    extras.reduce((sum, code) => sum + (product.options.extras.find((option) => option.code === code)?.price || 0), 0);

  async function onUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setUploadError("الملفات المقبولة: JPG أو PNG أو WEBP فقط.");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setUploadError("حجم الملف لازم يكون أقل من ١٢ ميجا.");
      return;
    }
    setUploading(true);
    setUploadError(null);
    try {
      setArtwork(await uploadArtwork(file));
    } catch (cause) {
      setUploadError(errorMessage(cause));
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function onAdd() {
    if (!canAdd) return;
    setPending(true);
    setAddError(null);
    const selection: CartSelection = {
      size: size || undefined,
      color: color || undefined,
      extras,
      text: hasText ? text.trim() : undefined,
      font: font || undefined,
      artworkId: artwork?.id || null,
      lineNote: lineNote.trim() || undefined,
    };
    try {
      await add(product.slug, qty, selection);
      setAdded(true);
      window.setTimeout(() => setAdded(false), 2200);
    } catch (cause) {
      setAddError(errorMessage(cause));
    } finally {
      setPending(false);
    }
  }

  function toggleExtra(code: string) {
    setExtras((current) => (current.includes(code) ? current.filter((item) => item !== code) : [...current, code]));
  }

  return (
    <>
      <div className="text-sm text-muted mb-8 flex items-center gap-2 flex-wrap">
        <Link href="/" className="hover:text-pink-deep">الرئيسية</Link>
        <span>/</span>
        <Link href={`/category/${product.category.slug}`} className="hover:text-pink-deep">{product.category.nameAr}</Link>
        <span>/</span>
        <span className="text-ink font-medium">{product.nameAr}</span>
      </div>

      <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
        <div>
          <div className="relative aspect-[4/5] bg-paper-2 overflow-hidden mb-4">
            <ProductVisual
              mark={product.visual?.mark}
              accent={product.visual?.accent}
              label={product.nameAr}
              brand={brand}
            />
            {product.badge ? (
              <span className="absolute top-4 right-4 bg-gold text-ink text-xs font-bold px-3 py-1.5 font-display z-10">{product.badge}</span>
            ) : null}
          </div>
          <div className="bg-paper-2 border border-line p-4 flex items-start gap-3">
            <ShieldCheck size={18} className="text-pink-deep shrink-0 mt-0.5" />
            <p className="text-sm text-muted leading-relaxed">{product.category.printGuideAr}</p>
          </div>
        </div>

        <div className="py-2" id="buy-options">
          <p className="text-pink-deep font-bold text-sm font-display mb-3">
            {product.category.nameAr} · {product.madeToOrder ? "طباعة حسب الطلب" : "جاهز في الورشة"}
          </p>
          <h1 className="font-display text-[34px] sm:text-[40px] font-extrabold text-ink leading-tight mb-4">{product.nameAr}</h1>
          <div className="flex items-center gap-3 mb-6 flex-wrap">
            <span className="font-display text-2xl font-extrabold text-ink">{formatPrice(estimated, product.currency)}</span>
            {estimated !== product.basePrice ? (
              <span className="text-sm text-muted">السعر الأساسي {formatPrice(product.basePrice, product.currency)}</span>
            ) : null}
            {product.compareAt ? (
              <span className="text-lg text-muted line-through">{formatPrice(product.compareAt, product.currency)}</span>
            ) : null}
          </div>
          <p className="text-muted leading-relaxed text-[17px] mb-6">{product.descriptionAr}</p>
          {product.summaryAr && product.summaryAr !== product.descriptionAr ? (
            <p className="text-sm text-muted mb-8 border-b border-line pb-8">{product.summaryAr}</p>
          ) : (
            <div className="mb-8 border-b border-line" />
          )}

          {product.options.sizes.length ? (
            <div className="mb-6">
              <label className="block font-display font-bold text-sm mb-3">المقاس</label>
              <div className="flex flex-wrap gap-2">
                {product.options.sizes.map((option) => (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => setSize(option.code)}
                    className={`option-pill ${size === option.code ? "option-pill-active" : ""}`}
                  >
                    {option.labelAr}
                    {option.price ? <span className="text-xs opacity-70">+{option.price}</span> : null}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {product.options.colors.length ? (
            <div className="mb-6">
              <label className="block font-display font-bold text-sm mb-3">اللون</label>
              <div className="flex flex-wrap gap-2">
                {product.options.colors.map((option) => (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => setColor(option.code)}
                    className={`option-pill ${color === option.code ? "option-pill-active" : ""}`}
                  >
                    {option.hex ? <span className="w-3 h-3 rounded-full border border-black/10" style={{ background: option.hex }} /> : null}
                    {option.labelAr}
                    {option.price ? <span className="text-xs opacity-70">+{option.price}</span> : null}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {product.options.extras.length ? (
            <div className="mb-6">
              <label className="block font-display font-bold text-sm mb-3">إضافات</label>
              <div className="flex flex-wrap gap-2">
                {product.options.extras.map((option) => {
                  const active = extras.includes(option.code);
                  return (
                    <button key={option.code} type="button" onClick={() => toggleExtra(option.code)} className={`option-pill ${active ? "option-pill-active" : ""}`}>
                      {active ? <Check size={14} /> : null}
                      {option.labelAr}
                      {option.price ? <span className="text-xs opacity-70">+{option.price}</span> : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {showText ? (
            <div className="mb-6">
              <label className="block font-display font-bold text-sm mb-3">
                نص الطباعة {mode === "text" ? "(مطلوب)" : "(اختياري)"}
              </label>
              <input
                className="field"
                maxLength={product.options.textMax || undefined}
                placeholder="مثال: اسمك — 2026"
                value={text}
                onChange={(event) => setText(event.target.value)}
              />
              {product.options.textMax ? (
                <p className="text-xs text-muted mt-1" dir="ltr">{text.trim().length}/{product.options.textMax}</p>
              ) : null}
              {product.options.fonts.length ? (
                <div className="flex flex-wrap gap-2 mt-3">
                  {product.options.fonts.map((option) => (
                    <button key={option.code} type="button" onClick={() => setFont(option.code)} className={`option-pill ${font === option.code ? "option-pill-active" : ""}`}>
                      {option.labelAr}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {showUpload ? (
            <div className="mb-6">
              <label className="block font-display font-bold text-sm mb-3">ملف التصميم {mode === "upload" ? "(مطلوب)" : "(اختياري)"}</label>
              <label className="flex items-center gap-3 border-2 border-dashed border-line bg-paper-2 p-4 cursor-pointer hover:border-pink-deep transition-colors">
                <Upload size={20} className="text-pink-deep shrink-0" />
                <span className="text-sm text-muted">
                  {uploading ? "جارٍ رفع الملف..." : artwork ? "تم رفع الملف — ارفع ملفًا آخر لتغييره" : "JPG / PNG / WEBP حتى ١٢ ميجا"}
                </span>
                <input type="file" className="hidden" accept="image/jpeg,image/png,image/webp" onChange={onUpload} />
              </label>
              {artwork ? (
                <a href={assetUrl(artwork.url)} target="_blank" rel="noreferrer" className="text-sm text-pink-deep underline underline-offset-4 mt-2 inline-block">
                  معاينة الملف المرفوع
                </a>
              ) : null}
              {uploadError ? <p className="text-sm text-red-700 mt-2">{uploadError}</p> : null}
            </div>
          ) : null}

          <div className="mb-6">
            <label className="block font-display font-bold text-sm mb-3">ملاحظة على الطلب (اختياري)</label>
            <input className="field" value={lineNote} onChange={(event) => setLineNote(event.target.value)} placeholder="مثال: هدية، يفضّل تغليف إضافي" />
          </div>

          <div className="flex items-stretch gap-4 mb-4">
            <div className="flex items-center border border-line bg-white">
              <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-3 hover:text-pink-deep" aria-label="تقليل"><Minus size={16} /></button>
              <span className="px-4 font-bold min-w-[48px] text-center">{qty}</span>
              <button type="button" onClick={() => setQty(Math.min(20, qty + 1))} className="px-4 py-3 hover:text-pink-deep" aria-label="زيادة"><Plus size={16} /></button>
            </div>
            <button type="button" onClick={onAdd} disabled={!canAdd} className="btn-primary flex-1 justify-center disabled:opacity-50 disabled:cursor-not-allowed">
              {pending ? "جارٍ الإضافة..." : added ? <><Check size={18} /> تمت الإضافة</> : <><ShoppingBag size={18} /> أضف للسلة</>}
            </button>
          </div>

          {!product.inStock ? <p className="text-sm text-red-700 mb-4">المنتج غير متاح حاليًا.</p> : null}
          {missingCustomization ? (
            <p className="text-sm text-red-700 mb-4">
              {mode === "upload" ? "ارفع ملف التصميم قبل الإضافة للسلة." : mode === "text" ? "اكتب النص المطلوب قبل الإضافة للسلة." : "ارفع ملفًا أو اكتب نصًا قبل الإضافة للسلة."}
            </p>
          ) : null}
          {textTooLong ? <p className="text-sm text-red-700 mb-4">النص أطول من الحد المسموح.</p> : null}
          {addError ? <p className="text-sm text-red-700 mb-4">{addError}</p> : null}
          {cartLoading ? <p className="text-sm text-muted mb-4">جارٍ تجهيز السلة...</p> : null}

          <div className="space-y-3 text-sm text-muted border-t border-line pt-6">
            <p className="flex items-center gap-3"><Truck size={18} className="text-pink-deep" /> مدة التجهيز: {product.leadDays} {product.leadDays === 1 ? "يوم" : "أيام عمل"}</p>
            <p className="flex items-center gap-3"><ShieldCheck size={18} className="text-pink-deep" /> الأسعار والشحن يحسبهم الـ API قبل تأكيد الطلب.</p>
            {product.stock !== null ? <p className="flex items-center gap-3"><Package size={18} className="text-pink-deep" /> الكمية المتاحة: {product.stock}</p> : null}
          </div>
        </div>
      </div>

      <div className="buy-bar lg:hidden">
        <span className="buy-price">{formatPrice(estimated, product.currency)}</span>
        <button
          type="button"
          className="btn btn-gold"
          disabled={pending || !product.inStock}
          aria-busy={pending}
          onClick={() => {
            if (canAdd) {
              onAdd();
              return;
            }
            document.getElementById("buy-options")?.scrollIntoView({ behavior: "smooth", block: "center" });
          }}
        >
          <ShoppingBag size={17} />
          {pending ? "جارٍ الإضافة…" : added ? "تمت الإضافة ✓" : "أضف للسلة"}
        </button>
      </div>
    </>
  );
}

"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Check,
  Clock,
  Loader2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  AlertTriangle,
} from "lucide-react";
import type { Brand, CartSelection, Product, Upload } from "@/lib/api";
import { assetUrl, errorMessage, formatPrice } from "@/lib/api";
import { mockupKindFor, productImageSources } from "@/lib/product-media";
import { useCart } from "@/lib/cart";
import { ArtworkUpload } from "./ArtworkUpload";
import { ProductMediaImage } from "./ProductMediaImage";
import { ProductMockupViewer } from "./ProductMockupViewer";
import { ProductCard } from "./ProductCard";
import { useToast } from "./Toast";

type AddState = "idle" | "adding" | "added" | "error";

/** Arabic needs a different noun form for 1, 2, 3–10 and 11+. */
function leadTimeLabel(days: number) {
  if (days === 1) return "يوم عمل واحد";
  if (days === 2) return "يومَي عمل";
  if (days <= 10) return `${days} أيام عمل`;
  return `${days} يوم عمل`;
}

export function ProductView({
  product,
  related,
  brand,
}: {
  product: Product;
  related: Product[];
  brand: Brand | null;
}) {
  const { add } = useCart();
  const { show } = useToast();
  const options = product.options;
  const [size, setSize] = useState(options.sizes.length === 1 ? options.sizes[0].code : "");
  const [color, setColor] = useState(options.colors.length === 1 ? options.colors[0].code : "");
  const [extras, setExtras] = useState<string[]>([]);
  const [font, setFont] = useState(options.fonts[0]?.code || "");
  const [text, setText] = useState("");
  const [lineNote, setLineNote] = useState("");
  const [artwork, setArtwork] = useState<Upload | null>(null);
  const [qty, setQty] = useState(1);
  const [state, setState] = useState<AddState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [media, setMedia] = useState<"photo" | "design">("photo");

  const mockupKind = mockupKindFor(product.slug, product.category.slug);
  const showDesign = Boolean(mockupKind) && media === "design";
  const hasRealPhoto = productImageSources(product).length > 0;

  const unitPrice =
    product.basePrice +
    (options.sizes.find((item) => item.code === size)?.price || 0) +
    (options.colors.find((item) => item.code === color)?.price || 0) +
    extras.reduce((sum, code) => sum + (options.extras.find((item) => item.code === code)?.price || 0), 0);

  const toggleExtra = (code: string) => {
    setExtras((current) => (current.includes(code) ? current.filter((item) => item !== code) : [...current, code]));
  };

  const handleAdd = async () => {
    if (state === "adding") return;
    setError(null);

    if (options.sizes.length > 0 && !size) {
      setError("اختار المقاس قبل الإضافة.");
      return;
    }
    if (options.colors.length > 0 && !color) {
      setError("اختار اللون قبل الإضافة.");
      return;
    }
    if (options.printMode === "upload" && !artwork) {
      setError("ارفع ملف التصميم قبل الإضافة.");
      return;
    }
    if (options.printMode === "text" && !text.trim()) {
      setError("اكتب النص اللي عايز تطبعه.");
      return;
    }
    if (options.printMode === "either" && !artwork && !text.trim()) {
      setError("ارفع ملف أو اكتب النص اللي عايز تطبعه.");
      return;
    }

    const selection: CartSelection = {};
    if (size) selection.size = size;
    if (color) selection.color = color;
    if (extras.length) selection.extras = extras;
    if (text.trim()) {
      selection.text = text.trim();
      if (font) selection.font = font;
    }
    if (artwork) selection.artworkId = artwork.id;
    if (lineNote.trim()) selection.lineNote = lineNote.trim();

    setState("adding");
    try {
      await add(product.slug, qty, selection);
      setState("added");
      show(`تمت إضافة ${product.nameAr} للسلة`, "/cart");
      setTimeout(() => setState("idle"), 1800);
    } catch (cause) {
      setState("error");
      setError(errorMessage(cause));
      setTimeout(() => setState("idle"), 4000);
    }
  };

  const mustUpload = options.printMode === "upload" || options.printMode === "either";
  const canType = options.printMode === "text" || options.printMode === "either";

  return (
    <div className="container-page py-10 sm:py-14 pb-28 lg:pb-14">
      <nav className="text-[13px] text-muted mb-8 flex items-center gap-2 flex-wrap" aria-label="مسار التنقل">
        <Link href="/" className="crumb-link hover:text-violet">
          الرئيسية
        </Link>
        <span>/</span>
        <Link href={`/category/${product.category.slug}`} className="crumb-link hover:text-violet">
          {product.category.nameAr}
        </Link>
        <span>/</span>
        <span className="text-ink font-semibold">{product.nameAr}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-12">
        <div className="order-2 lg:order-1">
          <div className="relative aspect-[4/5] bg-paper-2 overflow-hidden">
            {mockupKind && showDesign ? (
              <ProductMockupViewer
                kind={mockupKind}
                productName={product.nameAr}
                artworkUrl={artwork ? assetUrl(artwork.url) : null}
                text={text}
                mockups={product.mockups}
              />
            ) : (
              <ProductMediaImage
                product={product}
                brand={brand}
                sizes="(min-width: 1024px) 50vw, 100vw"
                priority
              />
            )}
            {product.badge ? <span className="badge">{product.badge}</span> : null}
          </div>

          {mockupKind ? (
            <div className="media-switch mt-3" role="group" aria-label="طريقة عرض المنتج">
              <button
                type="button"
                aria-pressed={media === "photo"}
                onClick={() => setMedia("photo")}
              >
                صورة المنتج
              </button>
              <button
                type="button"
                aria-pressed={media === "design"}
                onClick={() => setMedia("design")}
              >
                معاينة التصميم
              </button>
            </div>
          ) : null}

          {showDesign || !hasRealPhoto ? (
            <p className="text-xs text-muted mt-3">
              {showDesign
                ? "المعاينة تقريبية: الإطار المتقطع هو حدود الطباعة الآمنة. بنراجع الملف وأبعاده قبل التنفيذ."
                : "الصورة توضيحية للمنتج — المعاينة النهائية بتتأكد قبل الطباعة."}
            </p>
          ) : null}
        </div>

        <div className="order-1 lg:order-2">
          <p className="text-[13px] font-semibold text-pink-deep mb-2">{product.category.nameAr}</p>
          <h1 className="font-display text-[34px] sm:text-[40px] text-ink mb-3">{product.nameAr}</h1>
          <p className="text-lg text-muted leading-relaxed mb-5">{product.summaryAr}</p>
          <p className="font-display text-2xl font-extrabold text-ink tabular mb-6">
            {formatPrice(unitPrice, product.currency)}
          </p>
          <p className="text-[15px] text-muted leading-relaxed border-b border-line pb-6 mb-6">
            {product.descriptionAr}
          </p>

          {options.sizes.length > 0 ? (
            <fieldset className="mb-6">
              <legend className="text-[13px] font-semibold text-ink mb-3">المقاس *</legend>
              <div className="flex flex-wrap gap-2">
                {options.sizes.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setSize(item.code)}
                    aria-pressed={size === item.code}
                    className={`btn btn-sm ${size === item.code ? "btn-violet" : "btn-ghost text-ink"}`}
                  >
                    {item.labelAr}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}

          {options.colors.length > 0 ? (
            <fieldset className="mb-6">
              <legend className="text-[13px] font-semibold text-ink mb-3">اللون *</legend>
              <div className="flex flex-wrap gap-2">
                {options.colors.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setColor(item.code)}
                    aria-pressed={color === item.code}
                    className={`btn btn-sm ${color === item.code ? "btn-violet" : "btn-ghost text-ink"}`}
                  >
                    {item.hex ? (
                      <span className="w-4 h-4 rounded-full border border-line" style={{ background: item.hex }} />
                    ) : null}
                    {item.labelAr}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}

          {options.extras.length > 0 ? (
            <fieldset className="mb-6">
              <legend className="text-[13px] font-semibold text-ink mb-3">إضافات اختيارية</legend>
              <div className="flex flex-wrap gap-2">
                {options.extras.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => toggleExtra(item.code)}
                    aria-pressed={extras.includes(item.code)}
                    className={`btn btn-sm ${extras.includes(item.code) ? "btn-violet" : "btn-ghost text-ink"}`}
                  >
                    {item.labelAr}
                    {item.price ? <span className="tabular">+{formatPrice(item.price, product.currency)}</span> : null}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}

          {canType ? (
            <div className="mb-6">
              <label className="text-[13px] font-semibold text-ink block mb-2">
                النص المطبوع {options.printMode === "text" ? "*" : "(اختياري)"}
              </label>
              <input
                className="field min-h-[52px] w-full bg-white border-[1.5px] border-line px-4 py-3 outline-none focus:border-violet"
                value={text}
                maxLength={options.textMax}
                onChange={(event) => {
                  const value = event.target.value;
                  setText(value);
                  if (value.trim() && mockupKind) setMedia("design");
                }}
                placeholder="اكتب النص اللي عايز تطبعه"
              />
              {options.fonts.length > 0 ? (
                <div className="flex flex-wrap gap-2 mt-3">
                  {options.fonts.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => setFont(item.code)}
                      aria-pressed={font === item.code}
                      className={`btn btn-sm ${font === item.code ? "btn-violet" : "btn-ghost text-ink"}`}
                    >
                      {item.labelAr}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {mustUpload ? (
            <div className="mb-6">
              <ArtworkUpload
                onUpload={(upload) => {
                  setArtwork(upload);
                  if (upload && mockupKind) setMedia("design");
                }}
                label="ملف الطباعة"
                optional={options.printMode === "either"}
              />
            </div>
          ) : null}

          <div className="mb-6">
            <label className="text-[13px] font-semibold text-ink block mb-2">ملاحظة على الطلب (اختياري)</label>
            <input
              className="field min-h-[52px] w-full bg-white border-[1.5px] border-line px-4 py-3 outline-none focus:border-violet"
              value={lineNote}
              maxLength={160}
              onChange={(event) => setLineNote(event.target.value)}
              placeholder="أي تفصيل مهم للطباعة"
            />
          </div>

          {error ? (
            <div className="api-notice" role="alert">
              <AlertTriangle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <div className="flex items-stretch gap-3 mb-6">
            <div className="flex items-center border border-line bg-white min-h-[52px]">
              <button type="button" onClick={() => setQty((value) => Math.max(1, value - 1))} className="icon-btn" aria-label="تقليل الكمية">
                <Minus size={16} />
              </button>
              <span className="px-3 font-bold tabular min-w-[40px] text-center">{qty}</span>
              <button type="button" onClick={() => setQty((value) => Math.min(20, value + 1))} className="icon-btn" aria-label="زيادة الكمية">
                <Plus size={16} />
              </button>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              disabled={state === "adding" || !product.inStock}
              aria-busy={state === "adding"}
              className="btn btn-violet flex-1"
            >
              {state === "adding" ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> بنضيف…
                </>
              ) : state === "added" ? (
                <>
                  <Check size={18} /> تمت الإضافة ✓
                </>
              ) : state === "error" ? (
                <>تعذّرت الإضافة — جرّب تاني</>
              ) : !product.inStock ? (
                <>
                  <AlertTriangle size={18} /> غير متاح حاليًا
                </>
              ) : (
                <>
                  <ShoppingBag size={18} /> أضف للسلة
                </>
              )}
            </button>
          </div>

          <div className="space-y-3 text-[13.5px] text-muted border-t border-line pt-6">
            {!product.inStock ? (
              <p className="flex items-center gap-3 text-pink-deep font-semibold" role="status">
                <AlertTriangle size={17} className="shrink-0" /> المنتج غير متاح للطلب حاليًا. تقدر تسيب بياناتك في صفحة التواصل ونبلّغك عند توفره.
              </p>
            ) : null}
            {product.leadDays > 0 ? (
              <p className="flex items-center gap-3">
                <Clock size={17} className="text-violet shrink-0" /> التجهيز بياخد {leadTimeLabel(product.leadDays)} قبل الشحن، والشحن يتحدد حسب المحافظة عند إتمام الطلب.
              </p>
            ) : (
              <p className="flex items-center gap-3">
                <Truck size={17} className="text-violet shrink-0" /> الشحن يتحدد حسب المحافظة عند إتمام الطلب.
              </p>
            )}
            <p className="flex items-center gap-3">
              <ShieldCheck size={17} className="text-violet shrink-0" /> معاينة قبل الطباعة.
            </p>
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-24">
          <h2 className="font-display text-3xl text-ink mb-10">منتجات ممكن تعجبك</h2>
          <div className="prod-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} brand={brand} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-14 text-center">
        <Link href="/products" className="link-arrow">
          تصفّح كل المنتجات <ArrowLeft size={16} />
        </Link>
      </div>

      <div
        className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 backdrop-blur px-4 py-3 flex items-center gap-3"
        style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
      >
        <div className="shrink-0">
          <span className="block text-[11px] text-muted">الإجمالي</span>
          <b className="font-display text-lg tabular">{formatPrice(unitPrice, product.currency)}</b>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={state === "adding" || !product.inStock}
          aria-busy={state === "adding"}
          className="btn btn-violet flex-1"
        >
          {state === "adding"
            ? "بنضيف…"
            : state === "added"
              ? "تمت الإضافة ✓"
              : !product.inStock
                ? "غير متاح حاليًا"
                : "أضف للسلة"}
        </button>
      </div>
    </div>
  );
}

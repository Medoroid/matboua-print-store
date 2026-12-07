"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import {
  errorMessage,
  formatPrice,
  type Product,
  type Upload as UploadResult,
} from "@/lib/api";
import { ArtworkUpload } from "./ArtworkUpload";
import { ProductVisual } from "./Visuals";
import { useToast } from "./Toast";

export function CustomPrintForm({ products }: { products: Product[] }) {
  const { add, loading: cartLoading } = useCart();
  const { show } = useToast();
  const [slug, setSlug] = useState(products[0]?.slug || "");
  const [qty, setQty] = useState(1);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [artwork, setArtwork] = useState<UploadResult | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  const product = products.find((item) => item.slug === slug) || products[0];
  const mode = product?.options.printMode || "none";
  const showText = mode === "text" || mode === "either";
  const showUpload = mode === "upload" || mode === "either";
  const valid = Boolean(product) && (mode === "none" || (mode === "upload" ? Boolean(artwork) : mode === "text" ? Boolean(text.trim()) : Boolean(artwork || text.trim())));

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!product || !valid) return;
    setPending(true);
    setError(null);
    try {
      await add(product.slug, qty, {
        size: product.options.sizes[0]?.code,
        color: product.options.colors[0]?.code,
        extras: [],
        text: text.trim() || undefined,
        font: product.options.fonts[0]?.code,
        artworkId: artwork?.id || null,
        lineNote: note.trim() || undefined,
      });
      setAdded(true);
      show(`تمت إضافة ${product.nameAr} للسلة`, "/cart");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setPending(false);
    }
  }

  if (!products.length) {
    return (
      <div className="bg-paper-2 border border-line p-10 text-center">
        <h2 className="font-display text-2xl font-extrabold text-ink mb-2">لا توجد منتجات قابلة للتخصيص حاليًا</h2>
        <p className="text-muted mb-6">المنتجات بتيجي من الـ API، حاول تحديث الصفحة لاحقًا.</p>
        <Link href="/products" className="btn-primary inline-flex">شوف كل المنتجات <ArrowLeft size={18} /></Link>
      </div>
    );
  }

  if (added) {
    return (
      <div className="bg-paper-2 border border-line p-12 text-center">
        <CheckCircle2 size={56} className="text-pink-deep mx-auto mb-5" />
        <h2 className="font-display text-3xl font-extrabold text-ink mb-3">المنتج اتضاف للسلة</h2>
        <p className="text-muted leading-relaxed max-w-md mx-auto mb-8">
          كمل بياناتك واختر المحافظة في صفحة السلة — السعر النهائي والشحن هيحسبهم الـ API قبل تأكيد الطلب.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/cart" className="btn-primary inline-flex">اذهب للسلة <ArrowLeft size={18} /></Link>
          <button
            type="button"
            className="btn-outline"
            onClick={() => {
              setAdded(false);
              setArtwork(null);
              setText("");
              setNote("");
              setQty(1);
            }}
          >
            أضف منتج آخر
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-6">
        <div>
          <label className="block font-display font-bold text-sm mb-2">المنتج</label>
          <select className="field" value={slug} onChange={(event) => { setSlug(event.target.value); setArtwork(null); setText(""); }}>
            {products.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.nameAr} — {formatPrice(item.basePrice, item.currency)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-display font-bold text-sm mb-2">الكمية</label>
          <input type="number" min={1} max={20} className="field" value={qty} onChange={(event) => setQty(Number(event.target.value))} />
        </div>
      </div>

      {product ? (
        <div className="flex items-center gap-4 bg-paper-2 border border-line p-4">
          <div className="relative w-20 aspect-square shrink-0 overflow-hidden">
            <ProductVisual mark={product.visual?.mark} accent={product.visual?.accent} />
          </div>
          <div>
            <p className="font-display font-bold text-ink">{product.nameAr}</p>
            <p className="text-sm text-muted mt-1">{product.category.printGuideAr}</p>
          </div>
        </div>
      ) : null}

      {showText ? (
        <div>
          <label className="block font-display font-bold text-sm mb-2">النص المطلوب طباعته {mode === "text" ? "*" : "(اختياري)"}</label>
          <input
            className="field"
            maxLength={product?.options.textMax || undefined}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="مثال: اسمك، تاريخ مميز، أو جملة قصيرة"
          />
        </div>
      ) : null}

      {showUpload ? (
        <ArtworkUpload
          key={slug}
          onUpload={setArtwork}
          label="ملف التصميم"
          optional={mode === "either"}
        />
      ) : null}

      <div>
        <label className="block font-display font-bold text-sm mb-2">ملاحظات إضافية</label>
        <textarea className="field min-h-[110px] resize-y" value={note} onChange={(event) => setNote(event.target.value)} placeholder="المقاس، اللون، أو أي تفصيل يهمك..." />
      </div>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {cartLoading ? <p className="text-sm text-muted">جارٍ تجهيز السلة...</p> : null}

      <button type="submit" disabled={!valid || pending} className="btn-primary w-full sm:w-auto justify-center disabled:opacity-50 disabled:cursor-not-allowed">
        <ShoppingBag size={18} />
        {pending ? "جارٍ الإضافة..." : "أضف للسلة"}
      </button>
      <p className="text-sm text-muted">* السعر النهائي والشحن بيتحسبوا من الـ API في صفحة السلة قبل الدفع.</p>
    </form>
  );
}

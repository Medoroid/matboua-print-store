"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useParams } from "next/navigation";
import { ShoppingBag, Truck, ShieldCheck, Minus, Plus, Check, Upload } from "lucide-react";
import { getProductBySlug, formatPrice, products } from "@/lib/data";
import { useCart } from "@/lib/cart";
import { ProductCard } from "@/components/ProductCard";

export default function ProductPage() {
  const params = useParams<{ id: string }>();
  const product = getProductBySlug(params.id);
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [options, setOptions] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const [activeImg, setActiveImg] = useState(0);
  const [added, setAdded] = useState(false);

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-28 text-center">
        <h1 className="font-display text-3xl font-bold mb-4">المنتج غير موجود</h1>
        <Link href="/" className="btn-primary inline-flex">العودة للرئيسية</Link>
      </div>
    );
  }

  const handleAdd = () => {
    const chosen: Record<string, string> = {};
    product.options?.forEach((o) => { chosen[o.name] = options[o.name] || o.values[0]; });
    add({ product, qty, options: chosen, note: note || undefined });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-16">
      <div className="text-sm text-muted mb-8 flex items-center gap-2">
        <Link href="/" className="hover:text-magenta">الرئيسية</Link>
        <span>/</span>
        <Link href={`/category/${product.category}`} className="hover:text-magenta">المنتجات</Link>
        <span>/</span>
        <span className="text-ink font-medium">{product.name}</span>
      </div>

      <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
        <div>
          <div className="relative aspect-[4/5] bg-paper-warm overflow-hidden mb-4">
            <Image src={product.images[activeImg] || product.image} alt={product.name} fill className="object-cover" priority sizes="(max-width:1024px) 100vw, 50vw" />
            {product.badge && <span className="absolute top-4 right-4 bg-gold text-ink text-xs font-bold px-3 py-1.5 font-display">{product.badge}</span>}
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)} className={`relative aspect-square bg-paper-warm overflow-hidden border-2 ${activeImg === i ? "border-magenta" : "border-transparent hover:border-line"}`}>
                  <Image src={img} alt="" fill className="object-cover" sizes="120px" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="py-2">
          <p className="text-magenta font-bold text-sm font-display mb-3">{product.tags.join(" • ")}</p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-ink leading-tight mb-4">{product.name}</h1>
          <div className="flex items-center gap-3 mb-6">
            <span className="font-display text-2xl font-extrabold text-ink">{formatPrice(product.price)}</span>
            {product.compareAt && <span className="text-lg text-muted line-through">{formatPrice(product.compareAt)}</span>}
          </div>
          <p className="text-muted leading-relaxed text-[17px] mb-8 border-b border-line pb-8">{product.description}</p>

          {product.options?.map((opt) => (
            <div key={opt.name} className="mb-6">
              <label className="block font-display font-bold text-sm mb-3">{opt.name}</label>
              <div className="flex flex-wrap gap-2">
                {opt.values.map((v) => {
                  const active = (options[opt.name] || opt.values[0]) === v;
                  return (
                    <button key={v} onClick={() => setOptions({ ...options, [opt.name]: v })}
                      className={`px-4 py-2.5 text-sm font-semibold border transition-colors ${active ? "bg-ink text-paper border-ink" : "border-line text-ink hover:border-ink"}`}>
                      {v}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {product.customizable && (
            <div className="mb-6">
              <label className="block font-display font-bold text-sm mb-3">اسم / نص الطباعة (اختياري)</label>
              <input className="field" placeholder="مثال: سارة — 2026" value={note} onChange={(e) => setNote(e.target.value)} />
              <label className="mt-4 flex items-center gap-3 text-sm text-muted cursor-pointer hover:text-ink transition-colors w-fit">
                <span className="w-10 h-10 border border-line flex items-center justify-center bg-white"><Upload size={16} /></span>
                <span>ارفع تصميمك (صورة أو PDF) — يتم تأكيده بعد الطلب</span>
                <input type="file" className="hidden" accept="image/*,.pdf" />
              </label>
            </div>
          )}

          <div className="flex items-stretch gap-4 mb-6">
            <div className="flex items-center border border-line bg-white">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-3 hover:text-magenta" aria-label="تقليل"><Minus size={16} /></button>
              <span className="px-4 font-bold min-w-[48px] text-center">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="px-4 py-3 hover:text-magenta" aria-label="زيادة"><Plus size={16} /></button>
            </div>
            <button onClick={handleAdd} className="btn-primary flex-1 justify-center">
              {added ? <><Check size={18} /> تمت الإضافة</> : <><ShoppingBag size={18} /> أضف للسلة</>}
            </button>
          </div>

          <div className="space-y-3 text-sm text-muted border-t border-line pt-6">
            <p className="flex items-center gap-3"><Truck size={18} className="text-magenta" /> شحن خلال 2-5 أيام عمل</p>
            <p className="flex items-center gap-3"><ShieldCheck size={18} className="text-magenta" /> معاينة التصميم قبل الطباعة</p>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-24">
          <h2 className="font-display text-3xl font-extrabold text-ink mb-10">منتجات ممكن تعجبك</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}
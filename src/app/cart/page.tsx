"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2, Minus, Plus, ShoppingBag, ArrowLeft } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/data";

export default function CartPage() {
  const { items, remove, updateQty, total, clear } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-28 text-center">
        <ShoppingBag size={56} className="mx-auto text-line mb-6" />
        <h1 className="font-display text-3xl font-extrabold text-ink mb-3">سلتك فاضية</h1>
        <p className="text-muted mb-8">لسه ما ضفتش أي منتجات. ابدأ اختار حاجة تعجبك.</p>
        <Link href="/" className="btn-primary inline-flex">تصفح المنتجات <ArrowLeft size={18} /></Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
      <p className="section-label mb-4">سلة التسوق</p>
      <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-ink mb-12">سلتك</h1>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-6">
          {items.map((item) => {
            const k = JSON.stringify(item.options);
            return (
              <div key={item.product.id + k} className="flex gap-5 pb-6 border-b border-line">
                <div className="relative w-28 sm:w-36 aspect-[4/5] bg-paper-warm shrink-0 overflow-hidden">
                  <Image src={item.product.image} alt={item.product.name} fill className="object-cover" sizes="150px" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-4">
                    <div>
                      <Link href={`/product/${item.product.slug}`} className="font-display font-bold text-lg text-ink hover:text-magenta transition-colors">{item.product.name}</Link>
                      <div className="text-sm text-muted mt-1 space-y-0.5">
                        {Object.entries(item.options).map(([k, v]) => <p key={k}>{k}: {v}</p>)}
                        {item.note && <p>الطباعة: {item.note}</p>}
                      </div>
                    </div>
                    <button onClick={() => remove(item.product.id, item.options)} className="text-muted hover:text-magenta self-start p-1" aria-label="حذف">
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-5 gap-4">
                    <div className="flex items-center border border-line bg-white">
                      <button onClick={() => updateQty(item.product.id, item.options, item.qty - 1)} className="px-3 py-2 hover:text-magenta" aria-label="تقليل"><Minus size={14} /></button>
                      <span className="px-3 font-bold text-sm min-w-[40px] text-center">{item.qty}</span>
                      <button onClick={() => updateQty(item.product.id, item.options, item.qty + 1)} className="px-3 py-2 hover:text-magenta" aria-label="زيادة"><Plus size={14} /></button>
                    </div>
                    <span className="font-bold text-ink">{formatPrice(item.product.price * item.qty)}</span>
                  </div>
                </div>
              </div>
            );
          })}
          <button onClick={clear} className="text-sm text-muted hover:text-magenta underline underline-offset-4">إفراغ السلة</button>
        </div>

        <div className="bg-paper-warm border border-line p-8 h-fit sticky top-28">
          <h2 className="font-display text-xl font-extrabold text-ink mb-6">ملخص الطلب</h2>
          <div className="space-y-3 text-[15px] mb-6 pb-6 border-b border-line">
            <div className="flex justify-between"><span className="text-muted">المجموع الفرعي</span><span className="font-semibold">{formatPrice(total)}</span></div>
            <div className="flex justify-between"><span className="text-muted">الشحن</span><span className="font-semibold text-magenta">يُحسب عند التأكيد</span></div>
          </div>
          <div className="flex justify-between text-lg font-extrabold font-display mb-8">
            <span>الإجمالي</span><span>{formatPrice(total)}</span>
          </div>
          <CheckoutForm total={total} />
        </div>
      </div>
    </div>
  );
}

function CheckoutForm({ total }: { total: number }) {
  const { items, clear } = useCart();
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", address: "" });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "order", customer: f, items: items.map(i => ({ id: i.product.id, name: i.product.name, qty: i.qty, options: i.options, note: i.note, price: i.product.price })), total }) });
    } catch {}
    clear();
    setLoading(false);
    setSent(true);
  };

  if (sent) return (
    <div className="text-center py-4">
      <p className="font-display font-bold text-xl text-ink mb-2">تم استلام طلبك ✓</p>
      <p className="text-sm text-muted">هنتواصل معاك قريبًا للتأكيد.</p>
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-4">
      <input required className="field" placeholder="الاسم بالكامل" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />
      <input required className="field" placeholder="رقم الموبايل" dir="ltr" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} />
      <textarea required className="field min-h-[90px] resize-y" placeholder="العنوان بالتفصيل" value={f.address} onChange={e => setF({ ...f, address: e.target.value })} />
      <button type="submit" disabled={loading} className="btn-primary w-full justify-center disabled:opacity-60">
        {loading ? "جارٍ الإرسال..." : "تأكيد الطلب"}
      </button>
      <p className="text-xs text-muted text-center leading-relaxed">الدفع عند الاستلام أو تحويل — هنأكد معاك بالتليفون.</p>
    </form>
  );
}
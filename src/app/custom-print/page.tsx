"use client";
import { useState } from "react";
import Image from "next/image";
import { Upload, Sparkles, CheckCircle2 } from "lucide-react";

const productTypes = ["تيشيرت", "هودي", "مج", "تابلوه كانفس", "ميدالية", "أجندة", "ستيكرز", "توت باج"];

export default function CustomPrintPage() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", product: "تيشيرت", qty: "1", notes: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "custom-print", ...form }) });
    } catch {}
    setLoading(false);
    setSent(true);
  };

  return (
    <div>
      <section className="relative bg-ink text-paper overflow-hidden min-h-[42vh] flex items-end grain">
        <Image src="https://images.unsplash.com/photo-1562408590-e32931084e23?q=80&w=1600&auto=format&fit=crop" alt="طباعة مخصصة" fill className="object-cover opacity-30" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 relative w-full">
          <p className="text-gold font-display font-bold text-sm tracking-widest mb-3">PRINT ON DEMAND</p>
          <h1 className="font-display text-5xl sm:text-6xl font-extrabold mb-4">اطبع فكرتك</h1>
          <p className="text-paper/75 text-lg max-w-xl leading-relaxed">اختار المنتج، ابعتلنا تصميمك أو فكرتك، وهنرجعلك بمعاينة قبل الطباعة.</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="grid lg:grid-cols-5 gap-12">
          <div className="lg:col-span-3">
            {sent ? (
              <div className="bg-paper-warm border border-line p-12 text-center">
                <CheckCircle2 size={56} className="text-magenta mx-auto mb-5" />
                <h2 className="font-display text-3xl font-extrabold text-ink mb-3">وصلنا طلبك!</h2>
                <p className="text-muted leading-relaxed max-w-md mx-auto mb-8">هنراجع التفاصيل ونتواصل معاك بمعاينة وسعر نهائي قبل ما نبدأ الطباعة.</p>
                <button onClick={() => { setSent(false); setForm({ name: "", phone: "", product: "تيشيرت", qty: "1", notes: "" }); }} className="btn-outline">إرسال طلب آخر</button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block font-display font-bold text-sm mb-2">الاسم *</label>
                    <input required className="field" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="اسمك" />
                  </div>
                  <div>
                    <label className="block font-display font-bold text-sm mb-2">رقم الموبايل *</label>
                    <input required className="field" dir="ltr" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="01xxxxxxxxx" />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block font-display font-bold text-sm mb-2">المنتج</label>
                    <select className="field" value={form.product} onChange={e => setForm({ ...form, product: e.target.value })}>
                      {productTypes.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-display font-bold text-sm mb-2">الكمية</label>
                    <input type="number" min={1} className="field" value={form.qty} onChange={e => setForm({ ...form, qty: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className="block font-display font-bold text-sm mb-2">التفاصيل / الفكرة</label>
                  <textarea className="field min-h-[140px] resize-y" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="اكتب المقاس، اللون، والنص أو الفكرة اللي عايز تطبعها..." />
                </div>
                <div>
                  <label className="block font-display font-bold text-sm mb-2">ملف التصميم (اختياري)</label>
                  <label className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-line bg-paper-warm p-10 cursor-pointer hover:border-magenta transition-colors text-center">
                    <Upload size={28} className="text-magenta" />
                    <span className="font-semibold text-ink">اسحب ملفك هنا أو اضغط للرفع</span>
                    <span className="text-sm text-muted">PNG, JPG, PDF — حتى 20MB</span>
                    <input type="file" className="hidden" accept="image/*,.pdf" />
                  </label>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full sm:w-auto justify-center disabled:opacity-60">
                  <Sparkles size={18} />
                  {loading ? "جارٍ الإرسال..." : "ابعت طلب التخصيص"}
                </button>
                <p className="text-sm text-muted">* هنراجعة طلبك ونتواصل معاك لتأكيد السعر والمعاينة قبل التنفيذ.</p>
              </form>
            )}
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-ink text-paper p-8">
              <h3 className="font-display text-2xl font-extrabold mb-6 text-gold">إزاي بنشتغل؟</h3>
              <ol className="space-y-5">
                {[
                  ["ابعت فكرتك", "اختار المنتج واكتب التفاصيل أو ارفع تصميمك."],
                  ["نأكد المعاينة", "نجهزلك Mockup تشوف شكل المنتج النهائي."],
                  ["نطبع ونشحن", "بعد موافقتك نبدأ الطباعة ونوصلك لحد بابك."],
                ].map((s, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="font-display font-extrabold text-gold text-xl w-8 shrink-0">0{i + 1}</span>
                    <div>
                      <p className="font-bold mb-1">{s[0]}</p>
                      <p className="text-paper/65 text-sm leading-relaxed">{s[1]}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="relative aspect-[4/5] overflow-hidden">
              <Image src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=900&auto=format&fit=crop" alt="تيشيرت مطبوع" fill className="object-cover" sizes="(max-width:1024px) 100vw, 40vw" />
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-ink/80 to-transparent p-6">
                <p className="text-paper font-display font-bold text-lg">كل منتج بيتطبع مخصوص ليك.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
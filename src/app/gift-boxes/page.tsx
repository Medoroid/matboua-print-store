import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { getProductsByCategory, formatPrice } from "@/lib/data";

const boxes = [
  {
    name: "صندوق الاحتفال",
    price: 650,
    image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=1200&auto=format&fit=crop",
    items: ["مج مطبوع بتصميمك", "ميدالية محفورة", "كارت معايدة", "تغليف فاخر بشرائط"],
    for: "أعياد ميلاد وذكريات",
  },
  {
    name: "صندوق المكتب",
    price: 780,
    image: "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?q=80&w=1200&auto=format&fit=crop",
    items: ["أجندة مخصصة بالاسم", "مج حراري", "باك ستيكرز", "قلم + كارت"],
    for: "هدايا شركات وزملاء",
  },
  {
    name: "صندوق الذكرى",
    price: 920,
    image: "https://images.unsplash.com/photo-1607344645866-009c320b63e0?q=80&w=1200&auto=format&fit=crop",
    items: ["تابلوه كانفس A4", "مجين بصورة مشتركة", "ميدالية تاريخ مميز", "بوكس خشبي"],
    for: "خطوبة وزواج وذكرى",
  },
];

export default function GiftBoxesPage() {
  const products = getProductsByCategory("gift-boxes");
  return (
    <div>
      <section className="relative bg-ink text-paper overflow-hidden min-h-[44vh] flex items-end grain">
        <Image src="https://images.unsplash.com/photo-1513201099705-a9746e1e201f?q=80&w=1600&auto=format&fit=crop" alt="صناديق هدايا" fill className="object-cover opacity-30" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 relative w-full">
          <p className="text-gold font-display font-bold text-sm tracking-widest mb-3">جاهزة للإهداء</p>
          <h1 className="font-display text-5xl sm:text-6xl font-extrabold mb-4">صناديق الهدايا</h1>
          <p className="text-paper/75 text-lg max-w-xl leading-relaxed">منسّقة بعناية، مطبوعة بطابعك، ومغلّفة جاهزة تفرّح اللي بتحبه.</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          {boxes.map((box) => (
            <div key={box.name} className="group border border-line bg-white hover:shadow-xl transition-shadow duration-300">
              <div className="relative aspect-[4/5] overflow-hidden bg-paper-warm">
                <Image src={box.image} alt={box.name} fill className="object-cover transition-transform duration-700 group-hover:scale-105" sizes="(max-width:768px) 100vw, 33vw" />
                <div className="absolute top-4 right-4 bg-paper text-ink text-xs font-bold px-3 py-1.5 font-display">{box.for}</div>
              </div>
              <div className="p-7">
                <div className="flex items-baseline justify-between gap-4 mb-4">
                  <h2 className="font-display text-2xl font-extrabold text-ink">{box.name}</h2>
                  <span className="font-bold text-magenta text-lg">{formatPrice(box.price)}</span>
                </div>
                <ul className="space-y-2.5 mb-7">
                  {box.items.map((it) => (
                    <li key={it} className="flex items-start gap-3 text-[15px] text-muted">
                      <Check size={16} className="text-magenta mt-0.5 shrink-0" />
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
                <Link href={`/custom-print?box=${encodeURIComponent(box.name)}`} className="btn-primary w-full justify-center">
                  اطلب الصندوق <ArrowLeft size={18} />
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 bg-paper-warm border border-line p-8 sm:p-12 grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <p className="section-label mb-4">صندوق على مزاجك</p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-ink mb-4">عايز تنسّق صندوق مختلف؟</h2>
            <p className="text-muted leading-relaxed mb-6">اختار المنتجات اللي تحبها واحنا ننسقها في بوكس واحد بتغليف فاخر وكارت باسمك.</p>
            <Link href="/custom-print" className="btn-outline">نسّق صندوقك الخاص</Link>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden">
            <Image src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=1200&auto=format&fit=crop" alt="تغليف هدايا" fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
          </div>
        </div>

        {products.length > 0 && (
          <div className="mt-16">
            <h2 className="font-display text-2xl font-extrabold text-ink mb-8">منتجات ممكن تضيفها للصندوق</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
              {products.map((p) => (
                <Link key={p.id} href={`/product/${p.slug}`} className="group block">
                  <div className="relative aspect-square bg-paper-warm overflow-hidden mb-3">
                    <Image src={p.image} alt={p.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="25vw" />
                  </div>
                  <p className="font-display font-bold text-ink group-hover:text-magenta transition-colors">{p.name}</p>
                  <p className="text-sm text-muted">{formatPrice(p.price)}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
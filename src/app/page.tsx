import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Sparkles, Package, Truck, Palette, Star } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { products, categories } from "@/lib/data";

const gallery = [
  "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=900&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?q=80&w=900&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=900&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=900&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=900&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=900&auto=format&fit=crop",
];

export default function Home() {
  const featured = products.slice(0, 4);
  return (
    <div>
      {/* HERO */}
      <section className="relative bg-ink text-paper overflow-hidden grain min-h-[88vh] flex items-center">
        <div className="absolute inset-0 opacity-20" style={{backgroundImage: "radial-gradient(circle at 20% 30%, #d9468a 0%, transparent 35%), radial-gradient(circle at 80% 70%, #f0c24a 0%, transparent 30%)"}} />
        <div className="absolute left-0 top-0 bottom-0 w-[38%] hidden lg:block">
          <Image src="https://images.unsplash.com/photo-1562408590-e32931084e23?q=80&w=1200&auto=format&fit=crop" alt="طباعة فنية" fill className="object-cover opacity-35 mix-blend-luminosity" priority />
          <div className="absolute inset-0 bg-gradient-to-l from-ink via-ink/60 to-transparent" />
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20 relative w-full">
          <div className="max-w-3xl lg:mr-auto">
            <p className="section-label text-gold mb-6 reveal" style={{["--tw-text-opacity" as any]: 1}}>
              <span className="text-gold">استوديو الطباعة والهدايا</span>
            </p>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.08] mb-8 reveal reveal-d1">
              فكرتك تستاهل
              <span className="block mt-2">
                <span className="ink-underline text-ink">تتطبع.</span>
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-paper/75 leading-relaxed max-w-xl mb-10 reveal reveal-d2">
              أجندات، هدايا، ديكور، وملابس — نطبعها بطابعك وبجودة تفضل مميزة. من فكرة على ورق لمنتج بين إيديك.
            </p>
            <div className="flex flex-wrap gap-4 reveal reveal-d3">
              <Link href="/custom-print" className="btn-gold">
                <Sparkles size={18} />
                صمّم منتجك الآن
              </Link>
              <Link href="/category/gifts-decor" className="btn-outline border-paper/40 text-paper hover:bg-paper hover:text-ink">
                تصفح المنتجات
                <ArrowLeft size={18} />
              </Link>
            </div>
            <div className="flex flex-wrap gap-8 mt-14 pt-8 border-t border-paper/10 reveal reveal-d4">
              <div><span className="font-display text-3xl font-extrabold text-gold block">+500</span><span className="text-sm text-paper/60">منتج اتطبع بحب</span></div>
              <div><span className="font-display text-3xl font-extrabold text-gold block">48h</span><span className="text-sm text-paper/60">تجهيز سريع</span></div>
              <div><span className="font-display text-3xl font-extrabold text-gold block">100%</span><span className="text-sm text-paper/60">جودة طباعة مضمونة</span></div>
            </div>
          </div>
        </div>
        <div className="absolute bottom-8 left-8 hidden xl:flex items-center gap-3 text-paper/40 text-sm rotate-[-90deg] origin-bottom-left translate-x-8">
          <span className="w-10 h-px bg-paper/30" /> اسحب لتحت
        </div>
      </section>

      {/* MARQUEE */}
      <div className="bg-magenta text-white py-4 overflow-hidden border-y border-magenta-deep">
        <div className="marquee-track font-display font-bold text-sm sm:text-base tracking-wide">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex items-center gap-10 px-6">
              <span>طباعة حسب الطلب</span><span className="text-gold">✦</span>
              <span>أجندات مخصصة</span><span className="text-gold">✦</span>
              <span>هدايا بطابعك</span><span className="text-gold">✦</span>
              <span>تابلوهات كانفس</span><span className="text-gold">✦</span>
              <span>مجّات وتيشيرتات</span><span className="text-gold">✦</span>
              <span>صناديق هدايا</span><span className="text-gold">✦</span>
              <span>طباعة حسب الطلب</span><span className="text-gold">✦</span>
              <span>أجندات مخصصة</span><span className="text-gold">✦</span>
              <span>هدايا بطابعك</span><span className="text-gold">✦</span>
              <span>تابلوهات كانفس</span><span className="text-gold">✦</span>
              <span>مجّات وتيشيرتات</span><span className="text-gold">✦</span>
              <span>صناديق هدايا</span><span className="text-gold">✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20 sm:py-28">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <p className="section-label mb-4">الأقسام</p>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-ink leading-tight">
              اطبع اللي في <span className="text-magenta">بالك</span>
            </h2>
          </div>
          <p className="text-muted max-w-md leading-relaxed">
            من الهدايا الصغيرة للتفاصيل الكبيرة — اختار القسم وابدأ خصّص منتجك.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat, i) => (
            <Link key={cat.slug} href={cat.slug === "gift-boxes" ? "/gift-boxes" : `/category/${cat.slug}`} className="group relative aspect-[3/4] overflow-hidden bg-ink block">
              <Image src={cat.image} alt={cat.name} fill className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-75 group-hover:opacity-60" sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
              <div className="absolute inset-0 p-6 flex flex-col justify-end">
                <span className="text-gold text-xs font-bold tracking-widest mb-2 font-display">0{i + 1}</span>
                <h3 className="font-display text-2xl font-extrabold text-paper mb-2">{cat.name}</h3>
                <p className="text-paper/70 text-sm leading-relaxed mb-4 max-w-[90%]">{cat.description}</p>
                <span className="inline-flex items-center gap-2 text-gold font-bold text-sm group-hover:gap-3 transition-all">
                  تصفح القسم <ArrowLeft size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CUSTOM PRINT FEATURE */}
      <section className="bg-paper-warm border-y border-line overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-0 items-center">
            <div className="py-16 lg:py-24 lg:pl-16">
              <p className="section-label mb-4">خدمة الطباعة حسب الطلب</p>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-ink leading-[1.15] mb-6">
                ارفع تصميمك.
                <span className="block text-magenta">واحنا نطبعه.</span>
              </h2>
              <p className="text-muted text-lg leading-relaxed mb-8 max-w-lg">
                سواء لوجو، صورة، أو جملة بتحبها — اختار المنتج، ارفع فكرتك، وسيب الباقي علينا. طباعة دقيقة، ألوان ثابتة، وتسليم سريع.
              </p>
              <ul className="space-y-4 mb-10">
                {[
                  { icon: Palette, text: "اختار المنتج واللون والمقاس" },
                  { icon: Sparkles, text: "ارفع تصميمك أو اكتب فكرتك" },
                  { icon: Package, text: "نطبعها ونغلفها بعناية" },
                  { icon: Truck, text: "توصيل لحد باب بيتك" },
                ].map((s, i) => (
                  <li key={i} className="flex items-center gap-4">
                    <span className="w-11 h-11 bg-ink text-gold flex items-center justify-center shrink-0">
                      <s.icon size={20} />
                    </span>
                    <span className="font-semibold text-ink">{s.text}</span>
                  </li>
                ))}
              </ul>
              <Link href="/custom-print" className="btn-primary">
                ابدأ التخصيص
                <ArrowLeft size={18} />
              </Link>
            </div>
            <div className="relative h-[420px] lg:h-[680px]">
              <Image src="https://images.unsplash.com/photo-1616628188859-7a11abb6fcc9?q=80&w=1200&auto=format&fit=crop" alt="منتجات مطبوعة" fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
              <div className="absolute bottom-8 right-8 bg-paper p-5 shadow-xl max-w-[260px] hidden sm:block">
                <div className="flex gap-1 text-gold mb-2">{[...Array(5)].map((_,i)=><Star key={i} size={14} fill="currentColor" />)}</div>
                <p className="text-sm text-ink font-medium leading-relaxed">"الجودة أحسن من اللي توقعت، والتغليف تحفة!"</p>
                <p className="text-xs text-muted mt-2">— سارة، القاهرة</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20 sm:py-28">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <p className="section-label mb-4">مختاراتنا</p>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-ink">الأكثر طلبًا</h2>
          </div>
          <Link href="/category/gifts-decor" className="inline-flex items-center gap-2 font-bold text-ink hover:text-magenta transition-colors border-b-2 border-ink hover:border-magenta pb-1 self-start">
            شوف كل المنتجات <ArrowLeft size={18} />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
          {featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* GIFT BOX BANNER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-8">
        <div className="relative bg-ink text-paper overflow-hidden grid lg:grid-cols-2 min-h-[460px]">
          <div className="p-10 sm:p-14 lg:p-16 flex flex-col justify-center relative z-10">
            <span className="stamp text-gold border-gold self-start mb-6 text-sm">جاهز للإهداء</span>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold leading-tight mb-5">
              صندوق هدية
              <span className="block text-gold">يحكي عنك.</span>
            </h2>
            <p className="text-paper/70 text-lg leading-relaxed mb-8 max-w-md">
              صناديق منسقة بعناية — كل صندوق فيه منتجات مطبوعة بتصميمك، متغلفة وجاهزة تفرح اللي بتحبه.
            </p>
            <div>
              <Link href="/gift-boxes" className="btn-gold">
                اختار صندوقك <ArrowLeft size={18} />
              </Link>
            </div>
          </div>
          <div className="relative min-h-[300px] lg:min-h-full">
            <Image src="https://images.unsplash.com/photo-1513201099705-a9746e1e201f?q=80&w=1200&auto=format&fit=crop" alt="صندوق هدية" fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink/40 to-transparent lg:from-ink lg:via-transparent" />
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20 sm:py-28">
        <div className="text-center mb-12">
          <p className="section-label justify-center mb-4 before:hidden">
            <span className="inline-block w-7 h-[2px] bg-magenta" />
            <span>من شغلنا</span>
            <span className="inline-block w-7 h-[2px] bg-magenta" />
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-ink mb-4">كل قطعة ليها حكاية</h2>
          <p className="text-muted max-w-lg mx-auto">لقطات من منتجات اطبعناها لعملائنا — ممكن تكون الجاية بتاعتك.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          {gallery.map((src, i) => (
            <div key={i} className={`relative overflow-hidden bg-paper-warm ${i === 0 ? "md:row-span-2 aspect-[3/4] md:aspect-auto" : "aspect-square"}`}>
              <Image src={src} alt={`عمل مطبوع ${i + 1}`} fill className="object-cover hover:scale-105 transition-transform duration-700" sizes="(max-width:768px) 50vw, 33vw" />
            </div>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link href="/gallery" className="btn-outline">
            شوف المعرض كامل <ArrowLeft size={18} />
          </Link>
        </div>
      </section>

      {/* TRUST BAR */}
      <section className="border-t border-line bg-paper-warm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { icon: Truck, title: "شحن سريع", desc: "توصيل لكل المحافظات" },
            { icon: Palette, title: "تخصيص حر", desc: "صمم منتجك بطريقتك" },
            { icon: Package, title: "تغليف فاخر", desc: "جاهز للإهداء من غير مجهود" },
            { icon: Sparkles, title: "جودة طباعة", desc: "ألوان ثابتة وتفاصيل دقيقة" },
          ].map((f, i) => (
            <div key={i} className="flex gap-4 items-start">
              <span className="w-12 h-12 bg-ink text-gold flex items-center justify-center shrink-0"><f.icon size={22} /></span>
              <div>
                <h3 className="font-display font-bold text-ink mb-1">{f.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

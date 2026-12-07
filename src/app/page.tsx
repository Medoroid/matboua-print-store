import Link from "next/link";
import {
  ArrowLeft,
  Sparkles,
  Package,
  Truck,
  Palette,
  Check,
  ShieldCheck,
  Clock,
} from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { ApiNotice } from "@/components/States";
import { RetryButton } from "@/components/RetryButton";
import { CategoryVisual, PaletteArt, ProductVisual } from "@/components/Visuals";
import { getBrand, getCategories, getGallery, getProducts, formatPrice } from "@/lib/api";
import { SITE } from "@/lib/brand";

const marquee = [
  "طباعة حسب الطلب",
  "أجندات مخصصة",
  "هدايا بطابعك",
  "تابلوهات كانفس",
  "مجات وتيشيرتات",
  "صناديق هدايا",
];

export default async function Home() {
  const [brandResult, categoriesResult, featuredResult, galleryResult] = await Promise.allSettled([
    getBrand(),
    getCategories(),
    getProducts({ pageSize: 4 }),
    getGallery(),
  ]);

  const brand = brandResult.status === "fulfilled" ? brandResult.value : null;
  const categories = categoriesResult.status === "fulfilled" ? categoriesResult.value : [];
  const featured =
    featuredResult.status === "fulfilled"
      ? featuredResult.value
      : { products: [], page: 1, pageSize: 4, total: 0 };
  const gallery = galleryResult.status === "fulfilled" ? galleryResult.value : [];
  const apiDown = [brandResult, categoriesResult, featuredResult, galleryResult].some(
    (result) => result.status === "rejected",
  );

  const products = featured.products;
  const catalogTotal = featured.total;
  const freeFrom = brand?.freeShippingFrom || 1500;
  const heroProduct = products[0];
  const visualCategories = categories;
  const galleryWorks = gallery.slice(0, 6);

  return (
    <div>
      {apiDown ? (
        <div className="container-page pt-4">
          <ApiNotice message="تعذّر تحميل بعض بيانات المتجر من الخدمة. المعروض ناقص مؤقتًا ويمكنك إعادة المحاولة." />
          <div className="mt-3">
            <RetryButton />
          </div>
        </div>
      ) : null}
      {/* HERO */}
      <section className="hero">
        <div className="container-page hero-grid">
          <div>
            <span className="pill">
              <span className="dot" />
              {SITE.heroPill}
            </span>
            <h1 className="hero-title font-display">
              <span className="block">فكرتك تستاهل</span>
              <span className="block">
                <em>تتطبع.</em>
              </span>
            </h1>
            <p className="lead" style={{ maxWidth: "46ch" }}>
              أجندات، تابلوهات، مجات وتيشيرتات — نطبعها بجودة تلمس، وتوصل جاهزة للإهداء. من فكرة على ورق
              لمنتج بين إيديك.
            </p>
            <div className="hero-cta flex flex-wrap gap-3.5">
              <Link href="/custom-print" className="btn btn-gold">
                <Sparkles size={17} />
                صمّم منتجك الآن
              </Link>
              <Link href="/products" className="btn btn-ghost" style={{ color: "#F6EFE6" }}>
                تصفّح المنتجات
                <ArrowLeft size={17} />
              </Link>
            </div>
            <div className="hero-stats">
              <div className="stat">
                <b className="tabular">{catalogTotal ? catalogTotal.toLocaleString("ar-EG") : "—"}</b>
                <span>منتج مطبوع</span>
              </div>
              <div className="stat">
                <b className="tabular">{categories.length || "—"}</b>
                <span>أقسام متاحة</span>
              </div>
              <div className="stat">
                <b className="tabular">{formatPrice(freeFrom, brand?.currencyLabel || SITE.currencyLabel)}</b>
                <span>شحن مجاني يبدأ من</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="frame crop">
              <div className="shot">
                <ProductVisual
                  mark={heroProduct?.visual?.mark}
                  accent={heroProduct?.visual?.accent}
                  brand={brand}
                  label={heroProduct?.nameEn || SITE.latin}
                />
              </div>
              <div className="frame-note">
                <span className="ok">
                  <Check size={17} />
                </span>
                <span>
                  <b>معاينة قبل الطباعة</b>
                  <span>تشوف الشكل النهائي وتوافق</span>
                </span>
              </div>
            </div>
            <span className="side-label">{brand?.name ? `${brand.name.toUpperCase()} · EST. 2026` : "EST. 2026"}</span>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((group) => (
            <div className="marquee-group" key={group}>
              {marquee.map((word) => (
                <span key={`${group}-${word}`} className="flex items-center gap-[34px]">
                  {word}
                  <span className="sep">◆</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* CATEGORIES */}
      <section className="container-page section-space">
        <div className="flex items-end justify-between gap-8 flex-wrap mb-11">
          <div>
            <p className="eyebrow">الأقسام</p>
            <h2 className="section-title font-display">
              اطبع اللي في <span className="accent">بالك</span>
            </h2>
          </div>
          <p className="lede">من الهدايا الصغيرة للتفاصيل الكبيرة — اختار القسم وابدأ خصّص منتجك.</p>
        </div>
        <div className="cat-grid">
          {visualCategories.map((category, index) => (
            <Link key={category.slug} href={`/category/${category.slug}`} className="cat-card">
              <CategoryVisual category={category} brand={brand} />
              <div className="cat-body">
                <span className="cat-num">0{index + 1}</span>
                <h3 className="font-display">{category.nameAr}</h3>
                <p>{category.blurbAr}</p>
                <span className="cat-go">
                  تصفح القسم <ArrowLeft size={15} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CUSTOM PRINT */}
      <section className="section-space bg-ink on-dark relative overflow-hidden">
        <div className="container-page grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="eyebrow gold">خدمة الطباعة حسب الطلب</p>
            <h2 className="section-title font-display">
              ارفع تصميمك.
              <span className="block accent">واحنا نطبعه.</span>
            </h2>
            <p className="lede mt-4">
              لوجو، صورة، أو جملة بتحبها — اختار المنتج، ارفع فكرتك، وسيب الباقي علينا. طباعة دقيقة وألوان
              ثابتة.
            </p>
            <ol className="steps mt-7">
              {[
                ["اختار المنتج", "المقاس واللون والكمية اللي تناسبك."],
                ["ارفع التصميم", "JPG أو PNG أو WEBP لحد ١٢ ميجا."],
                ["نراجع المعاينة", "تشوف الشكل النهائي قبل الطباعة."],
                ["نطبع ونشحن", "توصيل لحد باب البيت."],
              ].map(([title, body], index) => (
                <li key={title} className="step">
                  <span className="n">0{index + 1}</span>
                  <div>
                    <b>{title}</b>
                    <span>{body}</span>
                  </div>
                </li>
              ))}
            </ol>
            <Link href="/custom-print" className="btn btn-gold mt-7">
              ابدأ التخصيص
              <ArrowLeft size={17} />
            </Link>
          </div>
          <div className="relative aspect-square overflow-hidden bg-ink-2">
            <ProductVisual mark="shirt" accent="blush" brand={brand} label="CUSTOM · PRINT" />
            <span className="absolute top-[18px] left-[18px] z-10 bg-gold text-ink text-[11px] font-bold tracking-[0.1em] px-3 py-1.5">
              حسب طلبك
            </span>
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="container-page section-space">
        <div className="flex items-end justify-between gap-8 flex-wrap mb-11">
          <div>
            <p className="eyebrow">مختاراتنا</p>
            <h2 className="section-title font-display">الأكثر طلبًا</h2>
          </div>
          <Link href="/products" className="link-arrow self-start">
            شوف كل المنتجات <ArrowLeft size={16} />
          </Link>
        </div>
        <div className="prod-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} brand={brand} />
          ))}
        </div>
      </section>

      {/* GIFT BANNER */}
      <section className="container-page pb-8">
        <div className="gift">
          <div className="gift-copy">
            <span className="stamp">
              <Sparkles size={13} /> جاهز للإهداء
            </span>
            <h2 className="font-display">
              صندوق هدية
              <span className="block accent">يحكي عنك.</span>
            </h2>
            <p>
              صناديق منسقة بعناية — كل صندوق فيه منتجات بتصميمك، متغلفة وجاهزة تفرح اللي بتحبه.
            </p>
            <Link href="/gift-boxes" className="btn btn-gold">
              اختار صندوقك <ArrowLeft size={17} />
            </Link>
          </div>
          <div className="gift-visual">
            <PaletteArt palette={["#150B24", "#E23C8E", "#F2CE73"]} categorySlug="box" title="GIFT BOX" brand={brand} />
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section className="container-page section-space">
        <div className="text-center mb-11">
          <p className="eyebrow center">من شغلنا</p>
          <h2 className="section-title font-display">كل قطعة ليها حكاية</h2>
          <p className="lede mx-auto text-center mt-3">
            عروض بصرية توضيحية من الكتالوج — الأعمال الحقيقية بتتضاف بعد أول طلبات.
          </p>
        </div>
        <div className="gal">
          {galleryWorks.map((work, index) => (
            <Link key={work.id} href="/gallery" aria-label={work.titleAr} className="group">
              <PaletteArt palette={work.palette} categorySlug={work.categorySlug} title={work.titleAr} brand={brand} />
              <span className="absolute bottom-2 right-2 z-10 bg-ink/80 text-paper text-[10px] px-2 py-0.5">
                {index === 0 ? "صورة توضيحية" : ""}
              </span>
            </Link>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link href="/gallery" className="btn btn-ghost">
            شوف المعرض كامل <ArrowLeft size={17} />
          </Link>
        </div>
      </section>

      {/* TRUST */}
      <section className="tint">
        <div className="container-page trust">
          {[
            { icon: Truck, title: "شحن لكل المحافظات", desc: `مجاني من ${formatPrice(freeFrom, brand?.currencyLabel || SITE.currencyLabel)}` },
            { icon: Palette, title: "تخصيص حر", desc: "صمم منتجك بطريقتك" },
            { icon: Package, title: "تغليف فاخر", desc: "جاهز للإهداء من غير مجهود" },
            { icon: ShieldCheck, title: "معاينة قبل الطباعة", desc: "تشوف الشكل النهائي وتوافق" },
          ].map((feature) => (
            <div key={feature.title} className="trust-item">
              <span className="ic">
                <feature.icon size={20} />
              </span>
              <div>
                <b>{feature.title}</b>
                <span>{feature.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* REAL OPERATIONS STRIP */}
      <section className="container-page py-8 border-t border-line">
        <div className="flex flex-wrap gap-6 justify-center text-sm text-muted">
          <span className="inline-flex items-center gap-2">
            <Clock size={16} className="text-violet" /> التجهيز حسب المنتج والمقاس
          </span>
          <span className="inline-flex items-center gap-2">
            <Check size={16} className="text-violet" /> {categories.length} أقسام و{catalogTotal ? catalogTotal.toLocaleString("ar-EG") : "—"} منتج في الكتالوج
          </span>
        </div>
      </section>
    </div>
  );
}

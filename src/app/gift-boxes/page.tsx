import Link from "next/link";
import { ArrowLeft, Package, Sparkles } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { ProductVisual } from "@/components/Visuals";
import { ApiNotice, EmptyState } from "@/components/States";
import { errorMessage, getBrand, getCategories, getProducts } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata = { title: "صناديق الهدايا" };

export default async function GiftBoxesPage() {
  const [brandResult, categoryResult, productResult] = await Promise.allSettled([
    getBrand(),
    getCategories(),
    getProducts({ category: "gift-boxes", pageSize: 50 }),
  ]);

  const brand = brandResult.status === "fulfilled" ? brandResult.value : null;
  const category = categoryResult.status === "fulfilled"
    ? categoryResult.value.find((item) => item.slug === "gift-boxes")
    : undefined;
  const products = productResult.status === "fulfilled" ? productResult.value.products : [];
  const errors = [brandResult, categoryResult, productResult]
    .filter((result) => result.status === "rejected")
    .map((result) => errorMessage((result as PromiseRejectedResult).reason));

  return (
    <div>
      {errors.length ? <div className="mx-auto max-w-7xl px-4 pt-6"><ApiNotice message={errors.join(" · ")} /></div> : null}
      <section className="relative bg-ink text-paper overflow-hidden min-h-[44vh] flex items-end grain">
        <ProductVisual mark="box" accent="gold" label={category?.nameAr} brand={brand} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-transparent" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 relative w-full">
          <p className="text-gold font-display font-bold text-sm tracking-widest mb-3">جاهزة للإهداء</p>
          <h1 className="font-display text-5xl sm:text-6xl font-extrabold mb-4">صناديق الهدايا</h1>
          <p className="text-paper/75 text-lg max-w-xl leading-relaxed">
            {category?.blurbAr || "منسّقة بعناية، مطبوعة بطابعك، ومغلّفة جاهزة تفرّح اللي بتحبه."}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        {products.length ? (
          <>
            <div className="flex items-center justify-between flex-wrap gap-4 mb-10">
              <p className="text-muted">كل الصناديق المتاحة: <span className="font-bold text-ink">{products.length}</span></p>
              <Link href="/custom-print" className="btn-outline">نَسّق صندوق خاص <ArrowLeft size={18} /></Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product) => (
                <div key={product.id} className="border border-line bg-white hover:shadow-xl transition-shadow duration-300">
                  <div className="relative aspect-[4/5] bg-paper-2 overflow-hidden">
                    <ProductVisual mark={product.visual?.mark} accent={product.visual?.accent} label={product.nameAr} brand={brand} />
                    {product.badge ? <span className="absolute top-4 right-4 bg-paper text-ink text-xs font-bold px-3 py-1.5 font-display z-10">{product.badge}</span> : null}
                  </div>
                  <div className="p-7">
                    <h2 className="font-display text-2xl font-extrabold text-ink mb-2">{product.nameAr}</h2>
                    <p className="text-muted text-sm leading-relaxed mb-5 min-h-[44px]">{product.summaryAr}</p>
                    {product.specs.contentsAr ? (
                      <div className="bg-paper-2 border border-line p-4 mb-6">
                        <p className="text-xs font-bold text-pink-deep mb-2">محتوى الصندوق</p>
                        <p className="text-sm text-muted leading-relaxed">{product.specs.contentsAr}</p>
                      </div>
                    ) : null}
                    <Link href={`/product/${product.slug}`} className="btn-primary w-full justify-center">
                      عرض الصندوق <ArrowLeft size={18} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <EmptyState title="لا توجد صناديق حاليًا" description="بيانات الصناديق بتيجي من الـ API. حاول تحديث الصفحة." />
        )}

        <div className="mt-16 bg-paper-2 border border-line p-8 sm:p-12 grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <p className="section-label mb-4">صندوق على مزاجك</p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-ink mb-4">عايز تنسّق صندوق مختلف؟</h2>
            <p className="text-muted leading-relaxed mb-6">
              {category?.printGuideAr || "اختار المنتجات اللي تحبها واحنا ننسقها في بوكس واحد بتغليف فاخر وكارت باسمك."}
            </p>
            <Link href="/custom-print" className="btn-outline">نسّق صندوقك الخاص</Link>
          </div>
          <div className="relative aspect-[16/10]">
            <ProductVisual mark="spark" accent="blush" label="CUSTOM GIFT BOX" brand={brand} />
          </div>
        </div>

        {productResult.status === "fulfilled" && productResult.value.products.length ? (
          <div className="mt-16">
            <div className="flex items-center gap-3 mb-8">
              <Package className="text-pink-deep" size={22} />
              <h2 className="font-display text-2xl font-extrabold text-ink">منتجات تقدر تضيفها</h2>
              <Sparkles className="text-gold" size={18} />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
              {productResult.value.products.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} brand={brand} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

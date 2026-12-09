import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { CategoryVisual } from "@/components/Visuals";
import { ApiNotice, EmptyState } from "@/components/States";
import { RetryButton } from "@/components/RetryButton";
import { errorMessage, getBrand, getCategories, getProducts } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const categories = await getCategories().catch(() => []);
  const category = categories.find((item) => item.slug === slug);
  return { title: category?.nameAr || "الأقسام" };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [brandResult, categoryResult, productResult] = await Promise.allSettled([
    getBrand(),
    getCategories(),
    getProducts({ category: slug, pageSize: 50 }),
  ]);

  const brand = brandResult.status === "fulfilled" ? brandResult.value : null;
  const categories = categoryResult.status === "fulfilled" ? categoryResult.value : [];
  const category = categories.find((item) => item.slug === slug);
  const products = productResult.status === "fulfilled" ? productResult.value.products : [];
  const errors = [brandResult, categoryResult, productResult]
    .filter((result) => result.status === "rejected")
    .map((result) => errorMessage((result as PromiseRejectedResult).reason));

  if (!category) {
    if (categoryResult.status === "rejected") {
      return (
        <div className="mx-auto max-w-7xl px-4 py-28">
          <div className="empty-state max-w-xl mx-auto">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink mb-3">
              تعذّر تحميل القسم
            </h1>
            <p className="text-muted leading-relaxed mb-8">
              خدمة المتجر مش متاحة دلوقتي، ومش معنى كده إن القسم مش موجود. جرّب تاني بعد لحظات.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <RetryButton />
              <Link href="/products" className="btn btn-outline">كل المنتجات</Link>
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className="mx-auto max-w-7xl px-4 py-28">
        <EmptyState
          title="القسم غير موجود"
          description="ممكن القسم اتوقف أو الرابط غلط. تصفح الأقسام المتاحة."
          href="/products"
          label="شوف كل المنتجات"
        />
      </div>
    );
  }

  return (
    <div>
      {errors.length ? <div className="mx-auto max-w-7xl px-4 pt-6"><ApiNotice message={errors.join("، ")} /></div> : null}
      <section className="relative bg-ink text-paper overflow-hidden min-h-[44vh] flex items-end">
        <CategoryVisual category={category} brand={brand} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/20" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 relative w-full">
          <p className="text-gold font-display font-bold text-sm tracking-widest mb-3">القسم</p>
          <h1 className="font-display text-5xl sm:text-6xl font-extrabold mb-4">{category.nameAr}</h1>
          <p className="text-paper/75 text-lg max-w-xl leading-relaxed">{category.blurbAr}</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <div className="bg-paper-2 border border-line p-5 sm:p-6 mb-10">
          <p className="section-label mb-3">دليل الطباعة</p>
          <p className="text-muted leading-relaxed max-w-3xl">{category.printGuideAr}</p>
        </div>

        <div className="flex items-center justify-between mb-10 pb-6 border-b border-line flex-wrap gap-4">
          <p className="text-muted"><span className="font-bold text-ink">{products.length}</span> منتج</p>
          <div className="flex gap-3 flex-wrap">
            {categories.map((item) => (
              <Link
                key={item.slug}
                href={`/category/${item.slug}`}
                className={`text-sm font-semibold px-4 py-2 border transition-colors ${
                  item.slug === slug ? "bg-ink text-paper border-ink" : "border-line text-muted hover:border-ink hover:text-ink"
                }`}
              >
                {item.nameAr}
              </Link>
            ))}
          </div>
        </div>

        {products.length ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} brand={brand} priority={index < 2} />
            ))}
          </div>
        ) : (
          <EmptyState title="لا توجد منتجات في هذا القسم" description=" جرّب قسم تاني أو شوف كل المنتجات." href="/products" label="كل المنتجات" />
        )}

        {category.kind !== "stock" ? (
          <div className="mt-16 bg-paper-2 border border-line p-8 sm:p-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-ink mb-2">عندك تصميم جاهز؟</h2>
              <p className="text-muted">ارفع ملفك واختار المنتج، وهنطبعُه لك بأعلى جودة.</p>
            </div>
            <Link href="/custom-print" className="btn-primary shrink-0">ابدأ التخصيص</Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}

import Link from "next/link";
import { Search } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { ApiNotice, EmptyState } from "@/components/States";
import { RetryButton } from "@/components/RetryButton";
import { errorMessage, getBrand, getCategories, getProducts } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata = { title: "كل المنتجات" };

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const query = await searchParams;
  const [brandResult, categoryResult, productResult] = await Promise.allSettled([
    getBrand(),
    getCategories(),
    getProducts({ pageSize: 50, q: query.q, category: query.category }),
  ]);

  const brand = brandResult.status === "fulfilled" ? brandResult.value : null;
  const categories = categoryResult.status === "fulfilled" ? categoryResult.value : [];
  const products = productResult.status === "fulfilled" ? productResult.value.products : [];
  const errors = [brandResult, categoryResult, productResult]
    .filter((result) => result.status === "rejected")
    .map((result) => errorMessage((result as PromiseRejectedResult).reason));

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
      {errors.length ? <ApiNotice message={errors.join("، ")} /> : null}
      <p className="section-label mb-4">الكتالوج</p>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-ink mb-3">كل المنتجات</h1>
          <p className="text-muted">{products.length} منتج متاح في البيانات الحالية</p>
        </div>
        <form className="flex gap-2" action="/products">
          <input className="field" name="q" defaultValue={query.q || ""} placeholder="ابحث باسم المنتج..." />
          <button className="btn-primary" type="submit" aria-label="بحث"><Search size={18} /></button>
        </form>
      </div>

      {categories.length ? (
        <div className="flex gap-3 flex-wrap mb-10 pb-6 border-b border-line">
          <Link href="/products" className={`text-sm font-semibold px-4 py-2 border transition-colors ${query.category ? "border-line text-muted hover:border-ink hover:text-ink" : "bg-ink text-paper border-ink"}`}>
            الكل
          </Link>
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/products?category=${category.slug}`}
              className={`text-sm font-semibold px-4 py-2 border transition-colors ${
                query.category === category.slug ? "bg-ink text-paper border-ink" : "border-line text-muted hover:border-ink hover:text-ink"
              }`}
            >
              {category.nameAr}
            </Link>
          ))}
        </div>
      ) : null}

      {products.length ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
          {products.map((product) => <ProductCard key={product.id} product={product} brand={brand} />)}
        </div>
      ) : productResult.status === "rejected" ? (
        <div className="empty-state">
          <h2 className="font-display text-2xl font-extrabold text-ink mb-2">تعذّر تحميل المنتجات</h2>
          <p className="text-muted mb-6 max-w-md mx-auto">
            خدمة المتجر مش متاحة دلوقتي. جرّب تاني بعد لحظات.
          </p>
          <RetryButton />
        </div>
      ) : (
        <EmptyState
          title="مفيش نتايج"
          description={query.q ? `لا توجد منتجات تطابق "${query.q}".` : "مفيش منتجات متاحة في الكتالوج دلوقتي. جرّب تاني لاحقًا."}
          href="/products"
          label="عرض الكل"
        />
      )}
    </div>
  );
}

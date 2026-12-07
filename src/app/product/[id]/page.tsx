import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ProductView } from "@/components/ProductView";
import { RetryButton } from "@/components/RetryButton";
import { ApiError, getBrand, getProduct, getProducts, type Product } from "@/lib/api";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  try {
    const product = await getProduct(id);
    return {
      title: product.nameAr,
      description: product.summaryAr,
      openGraph: {
        title: product.nameAr,
        description: product.summaryAr,
        type: "website",
        locale: "ar_EG",
      },
    };
  } catch (cause) {
    const missing = cause instanceof ApiError && cause.status === 404;
    return { title: missing ? "المنتج غير موجود" : "المنتج" };
  }
}

export default async function ProductPage({ params }: Params) {
  const { id } = await params;
  let product: Product;
  try {
    product = await getProduct(id);
  } catch (cause) {
    if (cause instanceof ApiError && cause.status === 404) notFound();
    return (
      <div className="container-page py-24 sm:py-32">
        <div className="empty-state max-w-xl mx-auto">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink mb-3">
            تعذّر تحميل المنتج
          </h1>
          <p className="text-muted leading-relaxed mb-8">
            خدمة المتجر مش متاحة دلوقتي، ومش معنى كده إن المنتج مش موجود. جرّب تاني بعد لحظات.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <RetryButton />
            <Link href="/products" className="btn btn-outline">كل المنتجات</Link>
          </div>
        </div>
      </div>
    );
  }

  const [relatedData, brand] = await Promise.all([
    getProducts({ category: product.category.slug, pageSize: 12 }).catch(() => ({ products: [] })),
    getBrand().catch(() => null),
  ]);
  const related = relatedData.products.filter((item) => item.id !== product.id).slice(0, 4);

  return <ProductView product={product} related={related} brand={brand} />;
}

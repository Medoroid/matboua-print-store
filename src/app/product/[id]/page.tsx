import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductView } from "@/components/ProductView";
import { getBrand, getProduct, getProducts } from "@/lib/api";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id).catch(() => null);
  if (!product) return { title: "المنتج غير موجود" };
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
}

export default async function ProductPage({ params }: Params) {
  const { id } = await params;
  const product = await getProduct(id).catch(() => null);
  if (!product) notFound();

  const [relatedData, brand] = await Promise.all([
    getProducts({ category: product.category.slug, pageSize: 12 }).catch(() => ({ products: [] })),
    getBrand().catch(() => null),
  ]);
  const related = relatedData.products.filter((item) => item.id !== product.id).slice(0, 4);

  return <ProductView product={product} related={related} brand={brand} />;
}

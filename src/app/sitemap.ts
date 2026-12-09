import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/api";

const BASE = (process.env.NEXT_PUBLIC_SITE_URL || "https://matboua-print-store.vercel.app").replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, catalog] = await Promise.all([
    getCategories().catch(() => []),
    getProducts({ pageSize: 100 }).catch(() => ({ products: [], page: 1, pageSize: 100, total: 0 })),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/products`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/gallery`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/gift-boxes`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/custom-print`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/orders/track`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/about`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/terms`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/shipping`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE}/returns`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE}/faq`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE}/contact`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const categoryPages: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${BASE}/category/${category.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const productPages: MetadataRoute.Sitemap = catalog.products.map((product) => ({
    url: `${BASE}/product/${product.slug}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticPages, ...categoryPages, ...productPages];
}

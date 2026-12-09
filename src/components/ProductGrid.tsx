import type { Brand, Product } from "@/lib/api";
import { ProductCard } from "./ProductCard";

/**
 * One product grid for every storefront listing (catalog, category, related).
 * New listing pages compose this instead of copying the grid markup and the
 * image-priority rules again.
 */
export function ProductGrid({
  products,
  brand,
  priorityCount = 0,
  className = "grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10",
}: {
  products: Product[];
  brand?: Brand | null;
  /** Number of leading cards that should load eagerly for LCP. */
  priorityCount?: number;
  className?: string;
}) {
  return (
    <div className={className}>
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          brand={brand}
          priority={index < priorityCount}
        />
      ))}
    </div>
  );
}

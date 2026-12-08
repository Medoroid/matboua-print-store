"use client";
import Image from "next/image";
import { useState } from "react";
import type { Brand, Product } from "@/lib/api";
import { productImageSources } from "@/lib/product-media";
import { ProductVisual } from "./Visuals";

/**
 * Product image with a graceful chain:
 * local 4:5 asset -> API image -> drawn ProductVisual.
 * Every candidate keeps `object-cover` inside the caller's 4:5 frame, so the
 * 1600x2000 files are never stretched.
 */
export function ProductMediaImage({
  product,
  brand,
  sizes,
  priority = false,
  className = "",
}: {
  product: Product;
  brand?: Brand | null;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const sources = productImageSources(product);
  const [failed, setFailed] = useState<string[]>([]);
  const src = sources.find((candidate) => !failed.includes(candidate));

  if (!src) {
    return (
      <ProductVisual
        mark={product.visual?.mark}
        accent={product.visual?.accent}
        brand={brand}
        label={product.nameEn}
        className={className}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={product.nameAr}
      fill
      sizes={sizes}
      priority={priority}
      onError={() => setFailed((current) => (current.includes(src) ? current : [...current, src]))}
      className={`object-cover ${className}`}
    />
  );
}

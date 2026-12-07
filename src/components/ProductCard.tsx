import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/data";
import { formatPrice } from "@/lib/data";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/product/${product.slug}`} className="product-card group block">
      <div className="relative aspect-[4/5] bg-paper-warm overflow-hidden mb-4">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="product-img object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
        {product.badge && (
          <span className="absolute top-4 right-4 bg-gold text-ink text-xs font-bold px-3 py-1.5 font-display">
            {product.badge}
          </span>
        )}
        {product.customizable && !product.badge && (
          <span className="absolute top-4 right-4 bg-ink/80 text-paper text-xs font-bold px-3 py-1.5 font-display backdrop-blur-sm">
            قابل للتخصيص
          </span>
        )}
        <div className="quick-add absolute bottom-0 inset-x-0 hidden sm:block">
          <div className="bg-ink text-paper py-3.5 text-center font-display font-bold text-sm flex items-center justify-center gap-2">
            <ShoppingBag size={16} />
            <span>عرض المنتج</span>
          </div>
        </div>
      </div>
      <div className="space-y-1.5">
        <p className="text-xs text-muted font-medium">{product.tags[0]}</p>
        <h3 className="font-display font-bold text-[17px] text-ink group-hover:text-magenta transition-colors leading-snug">
          {product.name}
        </h3>
        <div className="flex items-center gap-2">
          <span className="font-bold text-ink">{formatPrice(product.price)}</span>
          {product.compareAt && (
            <span className="text-sm text-muted line-through">{formatPrice(product.compareAt)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}

"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Check, Loader2, ShoppingBag } from "lucide-react";
import type { Brand, Product } from "@/lib/api";
import { assetUrl, errorMessage, formatPrice } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { useToast } from "./Toast";
import { ProductVisual } from "./Visuals";

type AddState = "idle" | "adding" | "added" | "error";

function needsChoice(product: Product) {
  const options = product.options;
  if (!options) return true;
  if (options.sizes.length > 1 || options.colors.length > 1) return true;
  if (options.extras.length > 0) return true;
  return options.printMode !== "none";
}

export function ProductCard({ product, brand }: { product: Product; brand?: Brand | null }) {
  const { add } = useCart();
  const { show } = useToast();
  const [state, setState] = useState<AddState>("idle");
  const choice = needsChoice(product);

  const handleAdd = async () => {
    if (state === "adding") return;
    setState("adding");
    try {
      await add(product.slug, 1, {});
      setState("added");
      show(`تمت إضافة ${product.nameAr} للسلة`, "/cart");
      setTimeout(() => setState("idle"), 1800);
    } catch (cause) {
      setState("error");
      show(errorMessage(cause));
      setTimeout(() => setState("idle"), 4000);
    }
  };

  return (
    <article className="card group">
      <Link href={`/product/${product.slug}`} className="block">
        <div className="card-media">
          {product.image ? (
            <Image
              src={assetUrl(product.image)}
              alt={product.nameAr}
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.045]"
            />
          ) : (
            <ProductVisual
              mark={product.visual?.mark}
              accent={product.visual?.accent}
              brand={brand}
              label={product.nameEn}
            />
          )}
          {product.badge ? <span className="badge gold">{product.badge}</span> : null}
          {!product.inStock ? <span className="badge pink">غير متاح حاليًا</span> : null}
        </div>
        <p className="card-tag">{product.category.nameAr}</p>
        <h3>{product.nameAr}</h3>
        <p className="price">
          <span>{formatPrice(product.basePrice, product.currency)}</span>
          {product.compareAt ? <span className="was">{formatPrice(product.compareAt, product.currency)}</span> : null}
        </p>
      </Link>

      {choice ? (
        <Link href={`/product/${product.slug}`} className="card-add" aria-label={`اختار مقاس ${product.nameAr}`}>
          <ShoppingBag size={15} />
          اختار المقاس
        </Link>
      ) : (
        <button
          type="button"
          className="card-add"
          onClick={handleAdd}
          disabled={state === "adding" || !product.inStock}
          aria-busy={state === "adding"}
          aria-label={`أضف ${product.nameAr} للسلة`}
        >
          {state === "adding" ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              بنضيف…
            </>
          ) : state === "added" ? (
            <>
              <Check size={15} />
              تمت الإضافة ✓
            </>
          ) : state === "error" ? (
            <>تعذّرت الإضافة — جرّب تاني</>
          ) : (
            <>
              <ShoppingBag size={15} />
              {product.inStock ? "أضف للسلة" : "غير متاح"}
            </>
          )}
        </button>
      )}
    </article>
  );
}

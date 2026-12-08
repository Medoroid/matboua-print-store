import { assetUrl, type Product } from "./api";
import type { MockupKind } from "./mockup-templates";

/**
 * Product artwork + mockup mapping.
 *
 * The 21 product PNGs and 7 mockup PNGs come from
 * Shared/galaxy-store/assets/ (1600x2000 product photos, 2000x2500 mockups).
 * They are copied into public/media for now because the backend /media routes
 * are not deployed yet. Once the backend release is live, the same paths
 * (/media/products/{slug}.png and /media/mockups/{kind}.png) resolve from the
 * API origin, so only `productImageSources` and `mockupImage` need to change.
 */
export const PRODUCT_IMAGE_BASE = "/media/products";

const PRODUCT_KIND: Record<string, MockupKind | null> = {
  "canvas-photo": "canvas",
  "canvas-gold-frame": "canvas",
  "canvas-trio": "canvas",
  "frame-gold-empty": "canvas",
  "tee-cotton": "tshirt",
  "tee-oversize": "tshirt",
  hoodie: "hoodie",
  "mug-ceramic": "mug",
  "mug-magic": "mug",
  "mug-travel": "mug",
  "agenda-named": "agenda",
  "agenda-weekly": "agenda",
  "planner-monthly": "agenda",
  "medal-acrylic": "medal",
  "medal-wood": "medal",
  "medal-metal": "medal",
  "box-galaxy": "box",
  "box-names": "box",
  "box-engagement": "box",
  // No mockup template exists for these two print types yet.
  "cards-set": null,
  "stickers-galaxy": null,
};

const CATEGORY_KIND: Record<string, MockupKind | null> = {
  canvases: "canvas",
  mugs: "mug",
  apparel: "tshirt",
  medals: "medal",
  agendas: "agenda",
  "gift-boxes": "box",
  ready: null,
};

export function mockupKindFor(slug: string, categorySlug: string): MockupKind | null {
  if (slug in PRODUCT_KIND) return PRODUCT_KIND[slug];
  return CATEGORY_KIND[categorySlug] ?? null;
}

export function localProductImage(slug: string) {
  return slug in PRODUCT_KIND ? `${PRODUCT_IMAGE_BASE}/${slug}.png` : null;
}

/**
 * Image candidates in display order: the local 4:5 asset first, then whatever
 * the API returned. The last fallback (the drawn ProductVisual) lives in the
 * component so a broken image never leaves an empty card.
 */
export function productImageSources(product: Pick<Product, "slug" | "image">) {
  const sources: string[] = [];
  const local = localProductImage(product.slug);
  if (local) sources.push(local);
  if (product.image) {
    const remote = assetUrl(product.image);
    if (!sources.includes(remote)) sources.push(remote);
  }
  return sources;
}

import { readMockups, type ProductMockup } from "./mockups";

const rawBase = process.env.NEXT_PUBLIC_API_URL || "https://galaxy-store-api.vercel.app";

export const API_BASE = rawBase.replace(/\/$/, "");
const PROXY_BASE = "/backend";

export class ApiError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string>;

  constructor(message: string, status: number, code = "INTERNAL", fields?: Record<string, string>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export function errorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) {
    if (/fetch failed|failed to fetch|networkerror|load failed/i.test(error.message)) {
      return "تعذّر الاتصال بخدمة المتجر. اتأكد من الإنترنت وجرّب تاني.";
    }
    return error.message;
  }
  return "حدث خطأ غير متوقع، حاول مرة أخرى.";
}

async function request<T>(path: string, init: RequestInit = {}, client = false): Promise<T> {
  const url = `${client ? PROXY_BASE : API_BASE}${path}`;
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  headers.set("Accept", "application/json");

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers,
      cache: "no-store",
      signal: init.signal ?? AbortSignal.timeout(10_000),
    });
  } catch (cause) {
    const timedOut = cause instanceof Error && (cause.name === "TimeoutError" || cause.name === "AbortError");
    throw new ApiError(
      timedOut
        ? "خدمة المتجر مش مستجيبة دلوقتي. جرّب تاني بعد لحظات."
        : "تعذّر الاتصال بخدمة المتجر. اتأكد من الإنترنت وجرّب تاني.",
      503,
      timedOut ? "TIMEOUT" : "NETWORK",
    );
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const error = payload?.error;
    throw new ApiError(
      error?.message || `طلب الـ API فشل (${response.status})`,
      response.status,
      error?.code || "INTERNAL",
      error?.fields,
    );
  }
  return payload as T;
}

/* ----------------------------- Types ----------------------------- */

export type Brand = {
  name: string;
  nameAr: string;
  taglineAr: string;
  taglineEn: string;
  logo: string;
  currency: string;
  currencyLabel: string;
  colors: Record<string, string>;
  type: { arabic: string; display: string; latin: string };
  hoursAr: string;
  pickupNote: string;
  shopPhone: string;
  supportEmail?: string;
  whatsapp?: string;
  address?: string;
  freeShippingFrom: number;
  instapay: { name: string; number: string; ready: boolean };
  payments: { code: string; labelAr: string }[];
  marks: string[];
};

export type Category = {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  blurbAr: string;
  printGuideAr: string;
  kind: "pod" | "mixed" | "stock";
  productCount: number;
};

export type OptionCode = {
  code: string;
  labelAr: string;
  price?: number;
  hex?: string;
};

export type ProductOptions = {
  printMode: "upload" | "text" | "either" | "none";
  textMax: number;
  fonts: OptionCode[];
  sizes: OptionCode[];
  colors: OptionCode[];
  extras: OptionCode[];
};

export type Product = {
  id: string;
  slug: string;
  category: { slug: string; nameAr: string; printGuideAr: string; kind: "pod" | "mixed" | "stock" };
  nameAr: string;
  nameEn: string;
  summaryAr: string;
  descriptionAr: string;
  image?: string | null;
  fulfillment: "pod" | "stock";
  madeToOrder: boolean;
  basePrice: number;
  compareAt: number | null;
  currency: string;
  badge: string | null;
  leadDays: number;
  stock: number | null;
  inStock: boolean;
  featured: boolean;
  options: ProductOptions;
  specs: Record<string, string>;
  visual: { mark: string; accent: string };
  /** Real product mockups. Empty until the admin adds templates for the product. */
  mockups: ProductMockup[];
};

export type GalleryWork = {
  id: string;
  titleAr: string;
  captionAr: string;
  categorySlug: string;
  palette: string[];
  featured: boolean;
};

export type Governorate = { code: string; nameAr: string; fee: number; etaAr: string };
export type QuoteZone = Governorate & { free: boolean; freeFrom: number };
export type Shipping = { freeFrom: number; governorates: Governorate[] };

export type CartSelection = {
  size?: string;
  color?: string;
  extras?: string[];
  text?: string;
  font?: string;
  artworkId?: string | null;
  lineNote?: string;
};

export type CartItemSnapshot = {
  size?: OptionCode | null;
  color?: OptionCode | null;
  extras?: OptionCode[];
  text?: string | null;
  font?: OptionCode | null;
  artworkId?: string | null;
  artworkPath?: string | null;
  lineNote?: string | null;
};

export type CartItem = {
  id: string;
  productSlug: string;
  nameAr: string;
  fulfillment: "pod" | "stock";
  qty: number;
  unitPrice: number;
  lineTotal: number;
  leadDays: number;
  /**
   * The API omits the snapshot for a line whose product went out of stock, so
   * every read must tolerate a missing snapshot instead of crashing the cart.
   */
  snapshot?: CartItemSnapshot | null;
  available: boolean;
  reason?: string;
  visual: { mark: string; accent: string };
};

export type Cart = {
  id: string;
  items: CartItem[];
  subtotal: number;
  currency: string;
  readyCount?: number;
  leadDays?: number;
};

export type Quote = {
  subtotal: number;
  discount: number;
  coupon: string | null;
  shipping: number | null;
  zone: QuoteZone | null;
  total: number;
  shippingPending: boolean;
  leadDays: number;
  readyCount: number;
  currency: string;
};

export type Upload = { id: string; url: string; mime: string; bytes: number };

export type Order = {
  number: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  customer: { name: string; phone: string; email?: string };
  address: {
    governorate: string;
    governorateNameAr?: string;
    city?: string;
    line?: string;
    fee: number;
    etaAr?: string;
  };
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  currency: string;
  coupon?: string | null;
  note?: string | null;
  items: CartItem[];
  events?: { status: string; note?: string; createdAt: string }[];
  createdAt: string;
  viewToken?: string;
};

export type ProductQuery = {
  page?: number;
  pageSize?: number;
  q?: string;
  category?: string;
  fulfillment?: "pod" | "stock";
  featured?: boolean;
};

/** Keeps the public product shape stable while attaching the mockup list. */
function withMockups(product: Product): Product {
  return { ...product, mockups: readMockups(product) };
}

/* --------------------------- Server reads -------------------------- */

function productSearch(query: ProductQuery = {}) {
  const params = new URLSearchParams();
  if (query.page) params.set("page", String(query.page));
  if (query.pageSize) params.set("pageSize", String(query.pageSize));
  if (query.q) params.set("q", query.q);
  if (query.category) params.set("category", query.category);
  if (query.fulfillment) params.set("fulfillment", query.fulfillment);
  if (query.featured) params.set("featured", "1");
  const search = params.toString();
  return search ? `?${search}` : "";
}

export async function getBrand() {
  return request<Brand>("/api/brand");
}

export async function getCategories() {
  const data = await request<{ categories: Category[] }>("/api/categories");
  return data.categories;
}

export async function getProducts(query: ProductQuery = {}) {
  const data = await request<{ products: Product[]; page: number; pageSize: number; total: number }>(
    `/api/products${productSearch(query)}`,
  );
  return { ...data, products: data.products.map(withMockups) };
}

export async function getProduct(slug: string) {
  const data = await request<{ product: Product }>(`/api/products/${encodeURIComponent(slug)}`);
  return withMockups(data.product);
}

export async function searchProducts(q: string, pageSize = 6) {
  const data = await request<{ products: Product[]; total: number }>(
    `/api/products${productSearch({ q, pageSize })}`,
    {},
    true,
  );
  return { ...data, products: data.products.map(withMockups) };
}

export async function getGallery() {
  const data = await request<{ works: GalleryWork[] }>("/api/gallery");
  return data.works;
}

export async function getShipping() {
  return request<Shipping>("/api/shipping");
}

export async function getShippingClient() {
  return request<Shipping>("/api/shipping", {}, true);
}

/* -------------------------- Client writes -------------------------- */

export async function createCart() {
  const data = await request<{ cart: Cart }>("/api/carts", { method: "POST", body: "{}" }, true);
  return data.cart;
}

export async function getCart(id: string) {
  const data = await request<{ cart: Cart }>(`/api/carts/${encodeURIComponent(id)}`, {}, true);
  return data.cart;
}

export async function addCartItem(id: string, body: { productSlug: string; qty: number; selection: CartSelection }) {
  const data = await request<{ cart: Cart; unitPrice: number }>(
    `/api/carts/${encodeURIComponent(id)}/items`,
    { method: "POST", body: JSON.stringify(body) },
    true,
  );
  return data.cart;
}

export async function updateCartItem(id: string, itemId: string, qty: number) {
  const data = await request<{ cart: Cart }>(
    `/api/carts/${encodeURIComponent(id)}/items/${encodeURIComponent(itemId)}`,
    { method: "PATCH", body: JSON.stringify({ qty }) },
    true,
  );
  return data.cart;
}

export async function deleteCartItem(id: string, itemId: string) {
  const data = await request<{ cart: Cart }>(
    `/api/carts/${encodeURIComponent(id)}/items/${encodeURIComponent(itemId)}`,
    { method: "DELETE" },
    true,
  );
  return data.cart;
}

export async function getQuote(cartId: string, governorate?: string, coupon?: string, init: RequestInit = {}) {
  const params = new URLSearchParams();
  if (governorate) params.set("governorate", governorate);
  if (coupon) params.set("coupon", coupon);
  const search = params.toString();
  const data = await request<{ quote: Quote }>(
    `/api/carts/${encodeURIComponent(cartId)}/quote${search ? `?${search}` : ""}`,
    init,
    true,
  );
  return data.quote;
}

export async function uploadArtwork(file: File) {
  const form = new FormData();
  form.append("file", file);
  const data = await request<{ upload: Upload }>("/api/uploads", { method: "POST", body: form }, true);
  return data.upload;
}

export type CheckoutBody = {
  cartId: string;
  customer: { name: string; phone: string; email?: string };
  address: { governorate: string; city?: string; line?: string };
  paymentMethod: string;
  instapayRef?: string;
  coupon?: string;
  note?: string;
};

export async function checkout(body: CheckoutBody) {
  const data = await request<{ order: Order }>("/api/checkout", { method: "POST", body: JSON.stringify(body) }, true);
  return data.order;
}

export async function trackOrder(number: string, phone: string) {
  const params = new URLSearchParams({ number, phone });
  const data = await request<{ order: Order }>(`/api/orders/track?${params.toString()}`, {}, true);
  return data.order;
}

export async function viewOrder(token: string) {
  const data = await request<{ order: Order }>(`/api/orders/view/${encodeURIComponent(token)}`);
  return data.order;
}

/* ------------------------------ Helpers ---------------------------- */

export function assetUrl(path?: string | null) {
  if (!path) return "/logo.jpeg";
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
}

export function formatPrice(value: number, label = "ج.م") {
  // The API sends the ISO code "EGP"; the storefront always shows the Arabic label.
  const shown = /^(egp|le|e£|جنيه)$/i.test(label) ? "ج.م" : label;
  return `${value.toLocaleString("ar-EG")} ${shown}`;
}

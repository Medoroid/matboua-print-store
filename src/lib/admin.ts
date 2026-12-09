import { ApiError, type Product } from "./api";
import { readMockups, type ProductMockup } from "./mockups";

const TOKEN_KEY = "galaxy-admin-token";
const PROXY = "/backend";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
};

export type AdminOrderSummary = {
  number: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  total: number;
  customer: { name: string; phone: string; email?: string | null };
  createdAt: string;
};

export type AdminStats = {
  orders: number;
  expectedEgp: number;
  collectedEgp: number;
  printQueue: number;
  lowStock: { slug: string; nameAr: string; stock: number }[];
  recent: AdminOrderSummary[];
};

export type AdminOrderItemSnapshot = {
  size?: { labelAr?: string } | null;
  color?: { labelAr?: string } | null;
  extras?: { labelAr?: string }[];
  text?: string | null;
  font?: { labelAr?: string } | null;
  artworkPath?: string | null;
  lineNote?: string | null;
};

export type AdminOrder = {
  number: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  customer: { name: string; phone: string; email?: string | null };
  address: {
    governorate: string;
    governorateNameAr?: string;
    city?: string;
    line?: string;
    fee?: number;
    etaAr?: string;
  };
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  coupon?: string | null;
  note?: string | null;
  items: {
    nameAr: string;
    fulfillment: string;
    qty: number;
    unitPrice: number;
    snapshot: AdminOrderItemSnapshot;
  }[];
  jobs: { id: string; status: string; spec: Record<string, unknown>; updatedAt: string }[];
  events: { status: string; note?: string | null; createdAt: string }[];
};

export type AdminPrintJob = {
  id: string;
  orderNumber: string;
  status: string;
  spec: Record<string, unknown>;
  updatedAt: string;
};

export type AdminProduct = Product & {
  active: boolean;
  sort?: number;
  brandId?: string | null;
  archivedAt?: string | null;
  archiveReason?: string | null;
  mockups?: ProductMockup[];
};

export type AdminCategory = {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  blurbAr: string;
  printGuideAr: string;
  kind: "pod" | "mixed" | "stock";
  sort: number;
  active: boolean;
  productCount: number;
};

export type BrandType = { arabic: string; display: string; latin: string };

export type AdminBrand = {
  name: string;
  nameAr: string;
  taglineAr: string;
  taglineEn: string;
  logo: string;
  currency: string;
  currencyLabel: string;
  colors: Record<string, string>;
  type: BrandType;
  hoursAr: string;
  pickupNote: string;
  shopPhone: string;
  whatsapp: string;
  supportEmail: string;
  address: string;
  freeShippingFrom: number;
  instapay: { name: string; number: string; ready: boolean };
  payments: { code: string; labelAr: string }[];
  marks: string[];
};

export type AdminSettings = Record<string, string>;

export type ProductOptionDraft = {
  code: string;
  labelAr: string;
  price: number;
  hex?: string;
};

/** Full body accepted by POST /api/admin/products (mirrors the backend zod schema). */
export type ProductInput = {
  slug: string;
  categorySlug: string;
  nameAr: string;
  nameEn: string;
  summaryAr: string;
  descriptionAr: string;
  fulfillment: "pod" | "stock";
  basePrice: number;
  compareAt?: number | null;
  badge?: string | null;
  image?: string | null;
  leadDays: number;
  stock?: number | null;
  featured?: boolean;
  brandId?: string | null;
  options: {
    printMode: "upload" | "text" | "either" | "none";
    textMax: number;
    fonts: { code: string; labelAr: string }[];
    sizes: ProductOptionDraft[];
    colors: ProductOptionDraft[];
    extras: ProductOptionDraft[];
  };
  specs: Record<string, string>;
  visual: { mark: VisualMark; accent: VisualAccent };
};

export const VISUAL_MARKS = [
  "frame",
  "frames",
  "mug",
  "shirt",
  "hoodie",
  "medal",
  "book",
  "box",
  "card",
  "spark",
] as const;

export const VISUAL_ACCENTS = [
  "gold",
  "violet",
  "blush",
  "lavender",
  "amber",
  "paper",
  "ink",
] as const;

export type VisualMark = (typeof VISUAL_MARKS)[number];
export type VisualAccent = (typeof VISUAL_ACCENTS)[number];

type RequestInitWithToken = RequestInit & { token?: string | null };

async function request<T>(path: string, init: RequestInitWithToken = {}): Promise<T> {
  const { token, ...rest } = init;
  const headers = new Headers(rest.headers);
  headers.set("Accept", "application/json");
  if (rest.body && !(rest.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${PROXY}${path}`, {
    ...rest,
    headers,
    cache: "no-store",
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const error = payload?.error;
    throw new ApiError(
      error?.message || `طلب الإدارة فشل (${response.status})`,
      response.status,
      error?.code || "INTERNAL",
      error?.fields,
    );
  }
  return payload as T;
}

/** True when the endpoint has not been deployed yet (backend branch not live). */
export function isEndpointMissing(cause: unknown) {
  if (!(cause instanceof ApiError)) return false;
  return cause.status === 404 || cause.status === 405 || cause.status === 501;
}

export function isSessionError(cause: unknown) {
  return cause instanceof ApiError && (cause.status === 401 || cause.status === 403);
}

export function adminToken() {
  if (typeof window === "undefined") return null;
  // The token used to live in localStorage. Retire any old copy so it cannot
  // outlive the tab, then use a tab-scoped session token.
  window.localStorage.removeItem(TOKEN_KEY);
  return window.sessionStorage.getItem(TOKEN_KEY);
}

export function saveAdminToken(token: string) {
  window.sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearAdminToken() {
  window.sessionStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(TOKEN_KEY);
}

export async function adminLogin(email: string, password: string) {
  return request<{ token: string; user: AdminUser }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function adminMe(token: string) {
  const data = await request<{ user: AdminUser }>("/api/auth/me", { token });
  return data.user;
}

/* ------------------------------ Orders ------------------------------ */

export async function adminStats(token: string) {
  return request<AdminStats>("/api/admin/stats", { token });
}

export async function adminOrders(token: string, status?: string) {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  const data = await request<{ orders: AdminOrderSummary[] }>(`/api/admin/orders${query}`, { token });
  return data.orders;
}

export async function adminOrder(token: string, number: string) {
  const data = await request<{ order: AdminOrder }>(
    `/api/admin/orders/${encodeURIComponent(number)}`,
    { token },
  );
  return data.order;
}

export async function patchAdminOrder(
  token: string,
  number: string,
  body: { status?: string; paymentStatus?: string; note?: string },
) {
  return request<{ order: { number: string; status: string; paymentStatus: string } }>(
    `/api/admin/orders/${encodeURIComponent(number)}`,
    { token, method: "PATCH", body: JSON.stringify(body) },
  );
}

export async function adminPrintJobs(token: string) {
  const data = await request<{ jobs: AdminPrintJob[] }>("/api/admin/print-jobs", { token });
  return data.jobs;
}

export async function patchPrintJob(token: string, id: string, status: string) {
  return request<{ job: { id: string; status: string } }>(
    `/api/admin/print-jobs/${encodeURIComponent(id)}`,
    { token, method: "PATCH", body: JSON.stringify({ status }) },
  );
}

/* ----------------------------- Products ----------------------------- */

function normalizeAdminProduct(product: AdminProduct): AdminProduct {
  return { ...product, mockups: readMockups(product) };
}

export async function adminProducts(token: string) {
  const data = await request<{ products: AdminProduct[] }>("/api/admin/products", { token });
  return data.products.map(normalizeAdminProduct);
}

export async function adminProduct(token: string, id: string) {
  const data = await request<{ product: AdminProduct }>(
    `/api/admin/products/${encodeURIComponent(id)}`,
    { token },
  );
  return normalizeAdminProduct(data.product);
}

export async function createAdminProduct(token: string, body: ProductInput) {
  const data = await request<{ product: AdminProduct }>("/api/admin/products", {
    token,
    method: "POST",
    body: JSON.stringify(body),
  });
  return normalizeAdminProduct(data.product);
}

export async function patchAdminProduct(
  token: string,
  id: string,
  body: Partial<ProductInput> & { active?: boolean },
) {
  const data = await request<{ product: AdminProduct }>(
    `/api/admin/products/${encodeURIComponent(id)}`,
    { token, method: "PATCH", body: JSON.stringify(body) },
  );
  return normalizeAdminProduct(data.product);
}

/**
 * Deletes a product. The backend answers 409 ACTIVE_ORDERS when the product
 * still has open orders, and archives instead of deleting when order history
 * exists. Callers should offer archive as the safe fallback.
 */
export async function deleteAdminProduct(token: string, id: string) {
  return request<{ ok?: boolean; archived?: boolean; deleted?: boolean; orders?: string[] }>(
    `/api/admin/products/${encodeURIComponent(id)}`,
    { token, method: "DELETE" },
  );
}

/** Archives a product (hidden + archivedAt) without deleting order history. */
export async function archiveAdminProduct(token: string, id: string, reason?: string) {
  const data = await request<{ product: AdminProduct }>(
    `/api/admin/products/${encodeURIComponent(id)}/archive`,
    { token, method: "PATCH", body: JSON.stringify(reason ? { reason } : {}) },
  );
  return normalizeAdminProduct(data.product);
}

/** Restores an archived product to the storefront. */
export async function restoreAdminProduct(token: string, id: string) {
  const data = await request<{ product: AdminProduct }>(
    `/api/admin/products/${encodeURIComponent(id)}/restore`,
    { token, method: "PATCH", body: "{}" },
  );
  return normalizeAdminProduct(data.product);
}

export async function uploadAdminProductImage(token: string, id: string, file: File) {
  const form = new FormData();
  form.append("file", file);
  const data = await request<{ product: AdminProduct; upload: { url: string; mime: string; bytes: number } }>(
    `/api/admin/products/${encodeURIComponent(id)}/image`,
    { token, method: "POST", body: form },
  );
  return data;
}

/* ---------------------------- Categories ---------------------------- */

export async function adminCategories(token: string) {
  const data = await request<{ categories: AdminCategory[] }>("/api/admin/categories", { token });
  return data.categories;
}

export type CategoryInput = {
  slug: string;
  nameAr: string;
  nameEn: string;
  blurbAr: string;
  printGuideAr: string;
  kind: "pod" | "mixed" | "stock";
  sort: number;
  active: boolean;
};

export async function createAdminCategory(token: string, body: CategoryInput) {
  const data = await request<{ category: AdminCategory }>("/api/admin/categories", {
    token,
    method: "POST",
    body: JSON.stringify(body),
  });
  return data.category;
}

export async function patchAdminCategory(token: string, id: string, body: Partial<CategoryInput>) {
  const data = await request<{ category: AdminCategory }>(
    `/api/admin/categories/${encodeURIComponent(id)}`,
    { token, method: "PATCH", body: JSON.stringify(body) },
  );
  return data.category;
}

export async function deleteAdminCategory(token: string, id: string) {
  return request<{ ok?: boolean; deleted?: boolean }>(
    `/api/admin/categories/${encodeURIComponent(id)}`,
    { token, method: "DELETE" },
  );
}

/* ------------------------------ Brand ------------------------------- */

export async function adminBrand(token: string) {
  const data = await request<{ brand: AdminBrand }>("/api/admin/brand", { token });
  return data.brand;
}

export async function patchAdminBrand(token: string, body: Partial<AdminBrand>) {
  const data = await request<{ brand: AdminBrand }>("/api/admin/brand", {
    token,
    method: "PATCH",
    body: JSON.stringify(body),
  });
  return data.brand;
}

/* ----------------------------- Mockups ------------------------------ */

export type MockupInput = {
  angle: string;
  imageUrl: string;
  maskSvg?: string | null;
  /** Free-form JSON object; the contract keeps it as-is (x, y, width, height, rotate…). */
  position: Record<string, number>;
  sort?: number;
};

export async function adminProductMockups(token: string, productId: string): Promise<ProductMockup[]> {
  const data = await request<{ mockups: unknown }>(
    `/api/admin/products/${encodeURIComponent(productId)}/mockups`,
    { token },
  );
  return readMockups({ mockups: data.mockups });
}

export async function createAdminMockup(token: string, productId: string, body: MockupInput) {
  return request<{ mockup: unknown }>(`/api/admin/products/${encodeURIComponent(productId)}/mockups`, {
    token,
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function patchAdminMockup(
  token: string,
  mockupId: string,
  body: Partial<MockupInput>,
) {
  return request<{ mockup: unknown }>(`/api/admin/mockups/${encodeURIComponent(mockupId)}`, {
    token,
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function deleteAdminMockup(token: string, mockupId: string) {
  return request<{ ok?: boolean }>(`/api/admin/mockups/${encodeURIComponent(mockupId)}`, {
    token,
    method: "DELETE",
  });
}

export async function uploadAdminMockupImage(token: string, productId: string, file: File) {
  const form = new FormData();
  form.append("file", file);
  return request<{ upload: { url: string } }>(
    `/api/admin/products/${encodeURIComponent(productId)}/mockups/image`,
    { token, method: "POST", body: form },
  );
}

/* ------------------------------ Coupons ----------------------------- */

export type AdminCoupon = {
  code: string;
  type: "percent" | "fixed";
  value: number;
  minSubtotal: number;
  active: boolean;
};

export type CouponInput = {
  code?: string;
  type: "percent" | "fixed";
  value: number;
  minSubtotal: number;
  active: boolean;
};

export async function adminCoupons(token: string) {
  const data = await request<{ coupons: AdminCoupon[] }>("/api/admin/coupons", { token });
  return data.coupons;
}

export async function createAdminCoupon(token: string, body: CouponInput & { code: string }) {
  const data = await request<{ coupon: AdminCoupon }>("/api/admin/coupons", {
    token,
    method: "POST",
    body: JSON.stringify(body),
  });
  return data.coupon;
}

export async function patchAdminCoupon(token: string, code: string, body: Omit<CouponInput, "code">) {
  const data = await request<{ coupon: AdminCoupon }>(`/api/admin/coupons/${encodeURIComponent(code)}`, {
    token,
    method: "PATCH",
    body: JSON.stringify(body),
  });
  return data.coupon;
}

export async function deleteAdminCoupon(token: string, code: string) {
  return request<{ deleted: boolean; code: string }>(`/api/admin/coupons/${encodeURIComponent(code)}`, {
    token,
    method: "DELETE",
  });
}

/* ------------------------------ Shipping ---------------------------- */

export type AdminShippingZone = {
  code: string;
  nameAr: string;
  fee: number;
  etaAr: string;
  active: boolean;
  overridden: boolean;
  /** Shipped default, shown when the admin resets the row. */
  defaultFee: number;
  defaultEtaAr: string;
};

export type AdminShipping = {
  freeShippingFrom: number;
  zones: AdminShippingZone[];
  driverNote?: string;
};

type ShippingPayload = {
  freeShippingFrom: number;
  governorates: { code: string; nameAr: string; fee: number; etaAr: string; active?: boolean; overridden?: boolean }[];
  overrides: { governorate: string; fee: number; etaAr: string; active: boolean }[];
  defaults: { code: string; nameAr: string; fee: number; etaAr: string }[];
};

export async function adminShipping(token: string): Promise<AdminShipping> {
  const data = await request<ShippingPayload>("/api/admin/shipping", { token });
  const overrides = new Map(data.overrides.map((row) => [row.governorate, row]));
  const zones = (data.defaults?.length ? data.defaults : data.governorates).map((zone) => {
    const row = overrides.get(zone.code);
    return {
      code: zone.code,
      nameAr: zone.nameAr,
      fee: row ? row.fee : zone.fee,
      etaAr: row?.etaAr || zone.etaAr,
      active: row ? row.active : true,
      overridden: Boolean(row),
      defaultFee: zone.fee,
      defaultEtaAr: zone.etaAr,
    };
  });
  return { freeShippingFrom: data.freeShippingFrom, zones };
}

export async function patchShippingThreshold(token: string, freeShippingFrom: number) {
  return request<{ freeShippingFrom: number }>("/api/admin/shipping", {
    token,
    method: "PATCH",
    body: JSON.stringify({ freeShippingFrom }),
  });
}

export async function patchShippingZone(
  token: string,
  code: string,
  body: { fee?: number; etaAr?: string; active?: boolean },
) {
  const data = await request<{ rate: { governorate: string; fee: number; etaAr: string; active: boolean } }>(
    `/api/admin/shipping/${encodeURIComponent(code)}`,
    { token, method: "PATCH", body: JSON.stringify(body) },
  );
  return data.rate;
}

export async function resetShippingZone(token: string, code: string) {
  return request<{ ok?: boolean }>(`/api/admin/shipping/${encodeURIComponent(code)}`, {
    token,
    method: "DELETE",
  });
}

/* --------------------------- Media library -------------------------- */

export type AdminMediaItem = {
  name: string;
  url: string;
  mime: string;
  bytes: number;
  createdAt: string;
  referenced: boolean;
};

export type AdminMedia = { driver: string; items: AdminMediaItem[] };

export async function adminMedia(token: string, limit = 50) {
  return request<AdminMedia>(`/api/admin/media?limit=${limit}`, { token });
}

export async function deleteAdminMedia(token: string, name: string) {
  return request<{ deleted: boolean; name: string; url: string }>(
    `/api/admin/media/${encodeURIComponent(name)}`,
    { token, method: "DELETE" },
  );
}

/* --------------------------- Store brands --------------------------- */

export type AdminStoreBrand = {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  logo: string | null;
  blurbAr: string;
  sort: number;
  active: boolean;
  productCount: number;
};

export async function adminStoreBrands(token: string) {
  const data = await request<{ brands: AdminStoreBrand[] }>("/api/admin/brands", { token });
  return data.brands;
}

/* ------------------------------ Settings ----------------------------- */


export async function adminSettings(token: string) {
  const data = await request<{ settings: AdminSettings }>("/api/admin/settings", { token });
  return data.settings;
}

export async function patchAdminSettings(token: string, body: AdminSettings) {
  const data = await request<{ settings: AdminSettings }>("/api/admin/settings", {
    token,
    method: "PATCH",
    body: JSON.stringify(body),
  });
  return data.settings;
}

import { ApiError, type Product } from "./api";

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

export type AdminProduct = Product & { active: boolean };

export type AdminSettings = Record<string, string>;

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

export async function adminStats(token: string) {
  const data = await request<AdminStats>("/api/admin/stats", { token });
  return data;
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

export async function adminProducts(token: string) {
  const data = await request<{ products: AdminProduct[] }>("/api/admin/products", { token });
  return data.products;
}

export async function patchAdminProduct(
  token: string,
  id: string,
  body: { basePrice?: number; stock?: number | null; active?: boolean },
) {
  const data = await request<{ product: AdminProduct }>(
    `/api/admin/products/${encodeURIComponent(id)}`,
    { token, method: "PATCH", body: JSON.stringify(body) },
  );
  return data.product;
}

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

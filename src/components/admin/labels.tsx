import { formatPrice } from "@/lib/api";

export const ORDER_STATUS: Record<string, string> = {
  new: "جديد",
  confirmed: "مؤكد",
  printing: "قيد الطباعة",
  ready: "جاهز",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

export const ORDER_STATUS_TONE: Record<string, string> = {
  new: "admin-chip-new",
  confirmed: "admin-chip-confirmed",
  printing: "admin-chip-printing",
  ready: "admin-chip-ready",
  shipped: "admin-chip-shipped",
  delivered: "admin-chip-delivered",
  cancelled: "admin-chip-cancelled",
};

export const PAYMENT_STATUS: Record<string, string> = {
  awaiting_transfer: "في انتظار التحويل",
  due_on_delivery: "مستحق عند الاستلام",
  paid: "مدفوع",
  refunded: "مسترد",
};

export const JOB_STATUS: Record<string, string> = {
  queued: "في الانتظار",
  printing: "قيد الطباعة",
  done: "تم",
  hold: "معلّق",
  cancelled: "ملغي",
};

export const JOB_STATUS_TONE: Record<string, string> = {
  queued: "admin-chip-new",
  printing: "admin-chip-printing",
  done: "admin-chip-delivered",
  hold: "admin-chip-hold",
  cancelled: "admin-chip-cancelled",
};

export const NEXT_STEP: Record<string, { status: string; label: string }> = {
  new: { status: "confirmed", label: "تأكيد الطلب" },
  confirmed: { status: "printing", label: "ابدأ الطباعة" },
  printing: { status: "ready", label: "جاهز للشحن" },
  ready: { status: "shipped", label: "تم الشحن" },
  shipped: { status: "delivered", label: "تم التسليم" },
};

export const PRINT_GROUPS = [
  { key: "queued", label: "في الانتظار" },
  { key: "printing", label: "قيد الطباعة" },
  { key: "done", label: "منتهي" },
  { key: "hold", label: "معلّق" },
] as const;

export const DATE_RANGES = [
  { key: "all", label: "كل التواريخ", days: 0 },
  { key: "today", label: "اليوم", days: 1 },
  { key: "7", label: "7 أيام", days: 7 },
  { key: "30", label: "30 يوم", days: 30 },
] as const;

export function money(value: number) {
  return formatPrice(value);
}

export function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" });
}

export function specValue(spec: Record<string, unknown>, key: string) {
  const value = spec?.[key];
  return typeof value === "string" ? value : "";
}

export function StatusChip({ status, kind = "order" }: { status: string; kind?: "order" | "job" }) {
  const tone = (kind === "job" ? JOB_STATUS_TONE : ORDER_STATUS_TONE)[status] || "admin-chip-hold";
  const label = (kind === "job" ? JOB_STATUS : ORDER_STATUS)[status] || status;
  return <span className={`admin-chip ${tone}`}>{label}</span>;
}

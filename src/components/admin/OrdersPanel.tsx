"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ChevronLeft, Download, Search } from "lucide-react";
import { errorMessage } from "@/lib/api";
import {
  adminOrder,
  adminOrders,
  isEndpointMissing,
  isSessionError,
  patchAdminOrder,
  patchPrintJob,
  type AdminOrder,
  type AdminOrderSummary,
} from "@/lib/admin";
import { useAdmin } from "./AdminProvider";
import {
  DATE_RANGES,
  formatDate,
  JOB_STATUS,
  money,
  NEXT_STEP,
  ORDER_STATUS,
  ORDER_STATUS_TONE,
  PAYMENT_STATUS,
  StatusChip,
} from "./labels";
import { ConfirmDialog, EmptyState, PageHeader, StatusNote, TableSkeleton } from "./ui";

export function OrdersPanel() {
  const { token, revision, expire } = useAdmin();
  const [orders, setOrders] = useState<AdminOrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [orderFilter, setOrderFilter] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderRange, setOrderRange] = useState<(typeof DATE_RANGES)[number]["key"]>("all");

  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderEdit, setOrderEdit] = useState({ status: "", paymentStatus: "", note: "" });
  const [savingOrder, setSavingOrder] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const [now] = useState(() => Date.now());

  const fail = (cause: unknown) => {
    if (isSessionError(cause)) {
      expire();
      return;
    }
    setError(errorMessage(cause));
  };

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    void (async () => {
      try {
        const next = await adminOrders(token);
        if (!cancelled) {
          setOrders(next);
          setError(null);
        }
      } catch (cause) {
        if (!cancelled) fail(cause);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, revision, expire]);

  async function loadOrder(number: string) {
    if (!token) return;
    setOrderLoading(true);
    setError(null);
    setSelectedOrder(null);
    try {
      const order = await adminOrder(token, number);
      setSelectedOrder(order);
      setOrderEdit({ status: order.status, paymentStatus: order.paymentStatus, note: order.note || "" });
    } catch (cause) {
      fail(cause);
    } finally {
      setOrderLoading(false);
    }
  }

  // Deep link from the overview: /admin/orders?number=GS-1006
  useEffect(() => {
    if (!token || typeof window === "undefined") return;
    const number = new URLSearchParams(window.location.search).get("number");
    if (!number) return;
    let cancelled = false;
    void (async () => {
      try {
        const order = await adminOrder(token, number);
        if (cancelled) return;
        setSelectedOrder(order);
        setOrderEdit({ status: order.status, paymentStatus: order.paymentStatus, note: order.note || "" });
      } catch (cause) {
        if (!cancelled) fail(cause);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function saveOrder(statusOverride?: string, paymentOverride?: string) {
    if (!token || !selectedOrder) return;
    setSavingOrder(true);
    setError(null);
    setNotice(null);
    try {
      await patchAdminOrder(token, selectedOrder.number, {
        status: statusOverride || orderEdit.status,
        paymentStatus: paymentOverride || orderEdit.paymentStatus,
        note: orderEdit.note.trim() || undefined,
      });
      const [fresh, nextOrders] = await Promise.all([
        adminOrder(token, selectedOrder.number),
        adminOrders(token),
      ]);
      setSelectedOrder(fresh);
      setOrderEdit({ status: fresh.status, paymentStatus: fresh.paymentStatus, note: fresh.note || "" });
      setOrders(nextOrders);
      setNotice(`تم تحديث الطلب ${fresh.number}`);
    } catch (cause) {
      fail(cause);
    } finally {
      setSavingOrder(false);
    }
  }

  async function confirmCancel() {
    if (!token || !cancelTarget) return;
    setCancelling(true);
    setError(null);
    try {
      await patchAdminOrder(token, cancelTarget, { status: "cancelled" });
      setCancelTarget(null);
      setSelectedOrder(null);
      setOrders(await adminOrders(token));
      setNotice(`تم إلغاء الطلب ${cancelTarget}`);
    } catch (cause) {
      fail(cause);
    } finally {
      setCancelling(false);
    }
  }

  async function updateJob(id: string, status: string) {
    if (!token) return;
    setError(null);
    setNotice(null);
    try {
      await patchPrintJob(token, id, status);
      if (selectedOrder) setSelectedOrder(await adminOrder(token, selectedOrder.number));
      setNotice("تم تحديث حالة الطباعة");
    } catch (cause) {
      if (isEndpointMissing(cause)) {
        setError("تعديل الطباعة من هنا محتاج مسار مش منشور بعد.");
      } else {
        fail(cause);
      }
    }
  }

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { "": orders.length };
    for (const order of orders) counts[order.status] = (counts[order.status] || 0) + 1;
    return counts;
  }, [orders]);

  const visibleOrders = useMemo(
    () =>
      orders.filter((order) => {
        const needle = orderSearch.trim().toLowerCase();
        const days = DATE_RANGES.find((range) => range.key === orderRange)?.days || 0;
        const since = days ? now - days * 24 * 60 * 60 * 1000 : 0;
        if (orderFilter && order.status !== orderFilter) return false;
        if (since && new Date(order.createdAt).getTime() < since) return false;
        if (!needle) return true;
        return (
          order.number.toLowerCase().includes(needle) ||
          order.customer.name.toLowerCase().includes(needle) ||
          order.customer.phone.toLowerCase().includes(needle)
        );
      }),
    [orders, orderSearch, orderRange, orderFilter, now],
  );

  function exportCsv() {
    const rows = [
      ["رقم الطلب", "العميل", "الهاتف", "الحالة", "الدفع", "الإجمالي", "التاريخ"],
      ...visibleOrders.map((order) => [
        order.number,
        order.customer.name,
        order.customer.phone,
        ORDER_STATUS[order.status] || order.status,
        PAYMENT_STATUS[order.paymentStatus] || order.paymentStatus,
        String(order.total),
        order.createdAt,
      ]),
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <PageHeader
        title="الطلبات"
        description="كل طلب من لحظة وصوله لحد تسليمه."
        actions={
          <button type="button" onClick={exportCsv} className="btn btn-outline btn-sm" disabled={!visibleOrders.length}>
            <Download size={16} aria-hidden="true" /> تصدير CSV
          </button>
        }
      />

      {error ? (
        <div className="api-notice mb-5" role="alert">
          <AlertTriangle size={18} className="shrink-0" aria-hidden="true" />
          <span className="flex-1">{error}</span>
        </div>
      ) : null}
      {notice ? (
        <div className="mb-5">
          <StatusNote tone="ok">{notice}</StatusNote>
        </div>
      ) : null}

      <div className="grid gap-3 mb-4">
        <div className="relative max-w-[360px]">
          <Search
            size={16}
            className="absolute inset-y-0 start-3 my-auto text-muted pointer-events-none"
            aria-hidden="true"
          />
          <input
            className="field ps-9"
            type="search"
            placeholder="ابحث برقم الطلب أو الاسم أو الهاتف…"
            aria-label="بحث في الطلبات"
            value={orderSearch}
            onChange={(event) => setOrderSearch(event.target.value)}
          />
        </div>

        <div className="admin-chips" role="group" aria-label="فلتر حالة الطلب">
          <button
            type="button"
            onClick={() => setOrderFilter("")}
            className={`admin-chip admin-chip-filter ${!orderFilter ? "is-active" : ""}`}
          >
            الكل <span className="admin-chip-count">{orders.length}</span>
          </button>
          {Object.entries(ORDER_STATUS).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setOrderFilter(value)}
              className={`admin-chip admin-chip-filter ${ORDER_STATUS_TONE[value]} ${orderFilter === value ? "is-active" : ""}`}
            >
              {label} <span className="admin-chip-count">{statusCounts[value] || 0}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            className="field max-w-[180px]"
            value={orderRange}
            onChange={(event) => setOrderRange(event.target.value as (typeof DATE_RANGES)[number]["key"])}
            aria-label="فلتر تاريخ الطلبات"
          >
            {DATE_RANGES.map((range) => (
              <option key={range.key} value={range.key}>
                {range.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto border border-line bg-white">
        <table className="admin-table w-full text-sm min-w-[760px]">
          <thead>
            <tr>
              <th>الطلب</th>
              <th>العميل</th>
              <th>الحالة</th>
              <th>الدفع</th>
              <th className="text-end">الإجمالي</th>
              <th>التاريخ</th>
              <th aria-label="إجراءات" />
            </tr>
          </thead>
          {loading ? (
            <TableSkeleton rows={6} columns={7} />
          ) : (
            <tbody>
              {visibleOrders.map((order) => (
                <tr key={order.number}>
                  <td className="font-bold" dir="ltr">
                    {order.number}
                  </td>
                  <td>
                    <span className="block">{order.customer.name}</span>
                    <span className="block text-xs text-muted" dir="ltr">
                      {order.customer.phone}
                    </span>
                  </td>
                  <td>
                    <StatusChip status={order.status} />
                  </td>
                  <td>{PAYMENT_STATUS[order.paymentStatus] || order.paymentStatus}</td>
                  <td className="text-end tabular">{money(order.total)}</td>
                  <td className="text-xs text-muted whitespace-nowrap">{formatDate(order.createdAt)}</td>
                  <td className="text-end">
                    <button type="button" onClick={() => void loadOrder(order.number)} className="link-arrow text-sm">
                      عرض <ChevronLeft size={15} aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
        {!loading && !visibleOrders.length ? (
          <EmptyState
            title="مفيش طلبات في الفلتر ده"
            body="غيّر الفلتر أو امسحه عشان تشوف كل الطلبات."
            action={
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setOrderFilter("");
                  setOrderSearch("");
                  setOrderRange("all");
                }}
              >
                امسح الفلاتر
              </button>
            }
          />
        ) : null}
      </div>

      {orderLoading ? <OrderDrawerSkeleton /> : null}

      {selectedOrder ? (
        <OrderDrawer
          order={selectedOrder}
          edit={orderEdit}
          saving={savingOrder}
          onChange={setOrderEdit}
          onSave={() => void saveOrder()}
          onNext={(status) => void saveOrder(status)}
          onJobStatus={(id, status) => void updateJob(id, status)}
          onCancel={() => setCancelTarget(selectedOrder.number)}
          onClose={() => setSelectedOrder(null)}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title={`هتلغي الطلب ${cancelTarget}؟`}
        body="العميل هيتلغى إشعاره، والمهمة هتتشال من طابور الطباعة. لا يمكن التراجع."
        confirmLabel="إلغاء الطلب"
        busy={cancelling}
        onCancel={() => setCancelTarget(null)}
        onConfirm={() => void confirmCancel()}
      />
    </div>
  );
}

function OrderDrawerSkeleton() {
  return (
    <div className="admin-drawer-backdrop" role="presentation">
      <aside className="admin-drawer" aria-busy="true" aria-label="بنجيب تفاصيل الطلب">
        <div className="p-6 space-y-4">
          <div className="skeleton h-7 w-40" />
          <div className="skeleton h-24 w-full" />
          <div className="skeleton h-32 w-full" />
          <div className="skeleton h-20 w-full" />
        </div>
      </aside>
    </div>
  );
}

function OrderDrawer({
  order,
  edit,
  saving,
  onChange,
  onSave,
  onNext,
  onJobStatus,
  onCancel,
  onClose,
}: {
  order: AdminOrder;
  edit: { status: string; paymentStatus: string; note: string };
  saving: boolean;
  onChange: (next: { status: string; paymentStatus: string; note: string }) => void;
  onSave: () => void;
  onNext: (status: string) => void;
  onJobStatus: (id: string, status: string) => void;
  onCancel: () => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closeHandler = useRef(onClose);
  const next = NEXT_STEP[order.status];

  useEffect(() => {
    closeHandler.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        closeHandler.current();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previous?.focus?.();
    };
  }, []);

  return (
    <div
      className="admin-drawer-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="admin-drawer" role="dialog" aria-modal="true" aria-labelledby="order-drawer-title" ref={panelRef}>
        <div className="admin-drawer-head">
          <div className="min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h3 id="order-drawer-title" className="font-display text-2xl text-ink" dir="ltr">
                {order.number}
              </h3>
              <StatusChip status={order.status} />
            </div>
            <p className="text-xs text-muted mt-1">
              آخر تحديث: {formatDate(order.events.at(-1)?.createdAt || "")}
            </p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} className="btn btn-ghost btn-sm text-ink">
            إغلاق
          </button>
        </div>

        <div className="admin-drawer-body">
          <section className="admin-drawer-card">
            <h4 className="font-bold text-ink mb-2">العميل</h4>
            <p>{order.customer.name}</p>
            <p className="text-sm text-muted">
              <a href={`tel:${order.customer.phone}`} dir="ltr" className="underline">
                {order.customer.phone}
              </a>
            </p>
            {order.customer.email ? (
              <p className="text-sm text-muted" dir="ltr">
                {order.customer.email}
              </p>
            ) : null}
            <p className="text-sm text-muted mt-2">
              {order.address.governorateNameAr || order.address.governorate}
              {order.address.city ? ` · ${order.address.city}` : ""}
            </p>
            {order.address.line ? <p className="text-sm text-muted">{order.address.line}</p> : null}
            <p className="text-xs text-muted mt-2">
              الدفع: {PAYMENT_STATUS[order.paymentStatus] || order.paymentStatus}
            </p>
          </section>

          <section>
            <h4 className="font-bold text-ink mb-2">المنتجات</h4>
            <div className="border border-line bg-white divide-y divide-line">
              {order.items.map((item, index) => {
                const artwork = item.snapshot?.artworkPath;
                return (
                  <div key={`${item.nameAr}-${index}`} className="p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-sm">
                          {item.nameAr} × {item.qty}
                        </p>
                        <p className="text-xs text-muted mt-1">
                          {[
                            item.snapshot?.size?.labelAr,
                            item.snapshot?.color?.labelAr,
                            item.snapshot?.text,
                            item.snapshot?.lineNote,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "من غير خيارات"}
                        </p>
                      </div>
                      <span className="font-bold tabular whitespace-nowrap">
                        {money(item.unitPrice * item.qty)}
                      </span>
                    </div>
                    <div className="mt-2 text-xs">
                      {artwork ? (
                        <span className="flex items-center gap-3">
                          <a href={artwork} target="_blank" rel="noreferrer" className="underline text-pink-deep font-semibold">
                            فتح ملف التصميم
                          </a>
                          <a href={artwork} download target="_blank" rel="noreferrer" className="underline text-pink-deep">
                            تحميل
                          </a>
                        </span>
                      ) : (
                        <span className="text-muted">لا يوجد ملف مرفوع — اطلب من العميل.</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="admin-drawer-card">
            <h4 className="font-bold text-ink mb-3">التسعير</h4>
            <dl className="text-sm space-y-2">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">المجموع الفرعي</dt>
                <dd className="tabular">{money(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">الشحن</dt>
                <dd className="tabular">{money(order.shipping)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">الخصم</dt>
                <dd className="tabular">{money(order.discount)}</dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-line pt-2 font-bold">
                <dt>الإجمالي</dt>
                <dd className="tabular">{money(order.total)}</dd>
              </div>
            </dl>
          </section>

          <details className="admin-drawer-card">
            <summary className="font-bold text-ink cursor-pointer">تعديل الحالة والدفع والملاحظة</summary>
            <div className="grid gap-3 mt-4">
              <div>
                <label className="block text-xs font-bold text-muted mb-2" htmlFor="order-status">
                  حالة الطلب
                </label>
                <select
                  id="order-status"
                  className="field"
                  value={edit.status}
                  onChange={(event) => onChange({ ...edit, status: event.target.value })}
                >
                  {Object.entries(ORDER_STATUS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-muted mb-2" htmlFor="order-payment">
                  حالة الدفع
                </label>
                <select
                  id="order-payment"
                  className="field"
                  value={edit.paymentStatus}
                  onChange={(event) => onChange({ ...edit, paymentStatus: event.target.value })}
                >
                  {Object.entries(PAYMENT_STATUS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-muted mb-2" htmlFor="order-note">
                  ملاحظة داخلية
                </label>
                <textarea
                  id="order-note"
                  className="field min-h-[80px] resize-y"
                  value={edit.note}
                  onChange={(event) => onChange({ ...edit, note: event.target.value })}
                  maxLength={300}
                />
              </div>
              <button type="button" onClick={onSave} disabled={saving} className="btn btn-outline">
                {saving ? "بنحفظ…" : "حفظ التعديلات"}
              </button>
            </div>
          </details>

          {order.jobs.length ? (
            <section>
              <h4 className="font-bold text-ink mb-2">أوامر الطباعة</h4>
              <div className="grid gap-2">
                {order.jobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex flex-wrap items-center justify-between gap-3 border border-line bg-white p-3"
                  >
                    <span className="text-sm">أمر {job.id.slice(0, 8)}</span>
                    <select
                      className="field max-w-[170px] min-h-[44px]"
                      value={job.status}
                      onChange={(event) => onJobStatus(job.id, event.target.value)}
                      aria-label={`حالة أمر الطباعة ${job.id}`}
                    >
                      {Object.entries(JOB_STATUS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section>
            <h4 className="font-bold text-ink mb-3">سجل الحالة</h4>
            <div className="space-y-3">
              {order.events.map((event, index) => (
                <div key={`${event.status}-${index}`} className="text-sm flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-pink-deep mt-2 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">{ORDER_STATUS[event.status] || event.status}</p>
                    {event.note ? <p className="text-xs text-muted">{event.note}</p> : null}
                    <p className="text-xs text-muted">{formatDate(event.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="admin-drawer-actions">
          {order.status === "cancelled" ? (
            <p className="text-sm text-muted">الطلب ملغي — مفيش خطوة تالية.</p>
          ) : next ? (
            <button type="button" onClick={() => onNext(next.status)} disabled={saving} className="btn btn-violet flex-1">
              {saving ? "بنحفظ…" : next.label}
            </button>
          ) : (
            <p className="text-sm text-muted">الطلب اتسلّم — مفيش خطوة تالية.</p>
          )}
          <button
            type="button"
            onClick={onCancel}
            disabled={saving || order.status === "cancelled"}
            className="btn btn-ghost text-pink-deep"
          >
            إلغاء الطلب
          </button>
        </div>
      </div>
    </div>
  );
}

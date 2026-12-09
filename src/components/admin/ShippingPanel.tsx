"use client";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Pencil, RotateCcw } from "lucide-react";
import { ApiError, errorMessage } from "@/lib/api";
import {
  adminShipping,
  isEndpointMissing,
  isSessionError,
  patchShippingThreshold,
  patchShippingZone,
  resetShippingZone,
  type AdminShipping,
  type AdminShippingZone,
} from "@/lib/admin";
import { useAdmin } from "./AdminProvider";
import { money } from "./labels";
import {
  ConfirmDialog,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  PendingApiCard,
  StatusNote,
  TableSkeleton,
  TextInput,
  Toggle,
} from "./ui";

export function ShippingPanel() {
  const { token, revision, expire } = useAdmin();
  const [data, setData] = useState<AdminShipping | null>(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [threshold, setThreshold] = useState("0");
  const [savingThreshold, setSavingThreshold] = useState(false);
  const [thresholdError, setThresholdError] = useState<string | null>(null);

  const [editing, setEditing] = useState<AdminShippingZone | null>(null);
  const [draft, setDraft] = useState({ fee: 0, etaAr: "", active: true });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [resetTarget, setResetTarget] = useState<AdminShippingZone | null>(null);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    void (async () => {
      try {
        const next = await adminShipping(token);
        if (!cancelled) {
          setData(next);
          setThreshold(String(next.freeShippingFrom));
          setError(null);
        }
      } catch (cause) {
        if (isSessionError(cause)) {
          expire();
          return;
        }
        if (!cancelled && isEndpointMissing(cause)) setPending(true);
        else if (!cancelled) setError(errorMessage(cause));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, revision, expire]);

  const stats = useMemo(() => {
    const zones = data?.zones || [];
    return {
      total: zones.length,
      overridden: zones.filter((zone) => zone.overridden).length,
      inactive: zones.filter((zone) => !zone.active).length,
    };
  }, [data]);

  function openEdit(zone: AdminShippingZone) {
    setEditing(zone);
    setDraft({ fee: zone.fee, etaAr: zone.etaAr, active: zone.active });
    setErrors({});
  }

  function applyZone(updated: { fee: number; etaAr: string; active: boolean }) {
    if (!editing) return;
    setData((current) =>
      current
        ? {
            ...current,
            zones: current.zones.map((zone) =>
              zone.code === editing.code
                ? { ...zone, fee: updated.fee, etaAr: updated.etaAr, active: updated.active, overridden: true }
                : zone,
            ),
          }
        : current,
    );
  }

  async function saveThreshold() {
    if (!token) return;
    const value = Number(threshold);
    if (!Number.isInteger(value) || value < 0) {
      setThresholdError("رقم صحيح صفر أو أكثر.");
      return;
    }
    setThresholdError(null);
    setSavingThreshold(true);
    setError(null);
    setNotice(null);
    try {
      const result = await patchShippingThreshold(token, value);
      setData((current) => (current ? { ...current, freeShippingFrom: result.freeShippingFrom } : current));
      setNotice(`تم تحديث حد الشحن المجاني إلى ${money(result.freeShippingFrom)}`);
    } catch (cause) {
      if (isSessionError(cause)) {
        expire();
        return;
      }
      if (cause instanceof ApiError && cause.status === 400) setThresholdError(errorMessage(cause));
      else setError(errorMessage(cause));
    } finally {
      setSavingThreshold(false);
    }
  }

  async function saveZone() {
    if (!token || !editing) return;
    const nextErrors: Record<string, string> = {};
    if (!Number.isInteger(draft.fee) || draft.fee < 0 || draft.fee > 2000) {
      nextErrors.fee = "من 0 إلى 2000 جنيه.";
    }
    if (!draft.etaAr.trim()) nextErrors.etaAr = "مدة التوصيل مطلوبة.";
    if (draft.etaAr.trim().length > 60) nextErrors.etaAr = "60 حرفًا كحد أقصى.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const rate = await patchShippingZone(token, editing.code, {
        fee: draft.fee,
        etaAr: draft.etaAr.trim(),
        active: draft.active,
      });
      applyZone({ fee: rate.fee, etaAr: rate.etaAr, active: rate.active });
      setNotice(`تم حفظ شحن ${editing.nameAr}`);
      setEditing(null);
    } catch (cause) {
      if (isSessionError(cause)) {
        expire();
        return;
      }
      if (cause instanceof ApiError && cause.fields) setErrors(cause.fields);
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  async function confirmReset() {
    if (!token || !resetTarget) return;
    setResetting(true);
    setError(null);
    setNotice(null);
    try {
      await resetShippingZone(token, resetTarget.code);
      setData((current) =>
        current
          ? {
              ...current,
              zones: current.zones.map((zone) =>
                zone.code === resetTarget.code
                  ? {
                      ...zone,
                      fee: zone.defaultFee,
                      etaAr: zone.defaultEtaAr,
                      active: true,
                      overridden: false,
                    }
                  : zone,
              ),
            }
          : current,
      );
      setNotice(`تم إرجاع ${resetTarget.nameAr} للشحن الافتراضي`);
      setResetTarget(null);
    } catch (cause) {
      if (isSessionError(cause)) {
        expire();
        return;
      }
      setError(errorMessage(cause));
      setResetTarget(null);
    } finally {
      setResetting(false);
    }
  }

  if (pending) {
    return (
      <div>
        <PageHeader title="الشحن والمحافظات" description="أسعار الشحن لكل محافظة." />
        <PendingApiCard
          title="إدارة الشحن"
          body="الشاشة جاهزة، لكن مسارات إعدادات الشحن لسه مش منشورة على الـAPI الحي."
          endpoints={[
            "GET /api/admin/shipping",
            "PATCH /api/admin/shipping",
            "PATCH /api/admin/shipping/:code",
            "DELETE /api/admin/shipping/:code",
          ]}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="الشحن والمحافظات"
        description={
          data
            ? `${stats.total} محافظة — ${stats.overridden} معدّلة يدويًا، ${stats.inactive} موقوفة.`
            : "أسعار ومدة التوصيل لكل محافظة."
        }
      />

      {error ? (
        <div className="api-notice mb-4" role="alert">
          <AlertTriangle size={18} className="shrink-0" aria-hidden="true" />
          <span className="flex-1">{error}</span>
        </div>
      ) : null}
      {notice ? (
        <div className="mb-4">
          <StatusNote tone="ok">{notice}</StatusNote>
        </div>
      ) : null}

      <div className="admin-subcard mb-6">
        <p className="font-bold text-ink mb-1">الشحن المجاني</p>
        <p className="text-xs text-muted mb-4 leading-relaxed">
          الطلب اللي فوق الحد ده بيبقى شحنه صفر. الرقم بيظهر في السلة وفي صفحة الشحن.
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-48">
            <Field label="الحد الأدنى (ج.م)" error={thresholdError || undefined}>
              {(id) => (
                <TextInput
                  id={id}
                  value={threshold}
                  onChange={setThreshold}
                  dir="ltr"
                  invalid={Boolean(thresholdError)}
                />
              )}
            </Field>
          </div>
          <button
            type="button"
            onClick={() => void saveThreshold()}
            disabled={savingThreshold}
            className="btn btn-violet btn-sm min-h-[44px]"
          >
            {savingThreshold ? "بنحفظ…" : "حفظ الحد"}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto border border-line bg-white">
        <table className="admin-table w-full text-sm min-w-[760px]">
          <thead>
            <tr>
              <th>المحافظة</th>
              <th>الكود</th>
              <th>سعر الشحن</th>
              <th>مدة التوصيل</th>
              <th>الحالة</th>
              <th>المصدر</th>
              <th aria-label="إجراءات" className="text-end">
                إجراء
              </th>
            </tr>
          </thead>
          {loading ? (
            <TableSkeleton rows={8} columns={7} />
          ) : (
            <tbody>
              {(data?.zones || []).map((zone) => (
                <tr key={zone.code}>
                  <td className="font-semibold">{zone.nameAr}</td>
                  <td className="text-xs text-muted" dir="ltr">
                    {zone.code}
                  </td>
                  <td className="tabular whitespace-nowrap">{zone.fee === 0 ? "مجاني" : money(zone.fee)}</td>
                  <td className="text-xs">{zone.etaAr}</td>
                  <td>
                    <span className={`admin-chip ${zone.active ? "admin-chip-delivered" : "admin-chip-cancelled"}`}>
                      {zone.active ? "متاح" : "موقوف"}
                    </span>
                  </td>
                  <td className="text-xs">
                    {zone.overridden ? (
                      <span className="admin-mini-flag">معدّل</span>
                    ) : (
                      <span className="text-muted">افتراضي</span>
                    )}
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(zone)}
                        className="admin-icon-action"
                        aria-label={`تعديل شحن ${zone.nameAr}`}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setResetTarget(zone)}
                        disabled={!zone.overridden}
                        className="admin-icon-action"
                        aria-label={`إرجاع ${zone.nameAr} للافتراضي`}
                        title="إرجاع للافتراضي"
                      >
                        <RotateCcw size={16} className={zone.overridden ? "" : "opacity-30"} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
        {!loading && data && !data.zones.length ? (
          <EmptyState title="مفيش محافظات" body="مسارات الشحن رجعت قائمة فاضية — راجع الباك إند." />
        ) : null}
      </div>

      <p className="text-xs text-muted mt-3 leading-relaxed">
        إيقاف محافظة بيمنع الشيك أوت عليها برسالة «الشحن غير متاح». الإرجاع للافتراضي بيرجّع سعر ومدة النسخة الأصلية.
      </p>

      <Modal
        open={Boolean(editing)}
        size="sm"
        busy={saving}
        onClose={() => setEditing(null)}
        title={editing ? `شحن ${editing.nameAr}` : "شحن محافظة"}
        description={editing ? `الافتراضي: ${money(editing.defaultFee)} · ${editing.defaultEtaAr}` : undefined}
        footer={
          <div className="flex justify-end gap-2 w-full">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(null)} disabled={saving}>
              إلغاء
            </button>
            <button type="button" className="btn btn-violet btn-sm" onClick={() => void saveZone()} disabled={saving}>
              {saving ? "بنحفظ…" : "حفظ"}
            </button>
          </div>
        }
      >
        <div className="grid gap-4">
          <Field label="سعر الشحن (ج.م)" required error={errors.fee} hint="من 0 (مجاني) إلى 2000.">
            {(id) => (
              <TextInput
                id={id}
                value={String(draft.fee)}
                onChange={(fee) => setDraft({ ...draft, fee: Number(fee) || 0 })}
                dir="ltr"
                invalid={Boolean(errors.fee)}
              />
            )}
          </Field>
          <Field label="مدة التوصيل" required error={errors.etaAr} hint="مثال: يوم إلى يومين.">
            {(id) => (
              <TextInput
                id={id}
                value={draft.etaAr}
                onChange={(etaAr) => setDraft({ ...draft, etaAr })}
                maxLength={60}
                invalid={Boolean(errors.etaAr)}
              />
            )}
          </Field>
          <Toggle
            checked={draft.active}
            onChange={(active) => setDraft({ ...draft, active })}
            label="المحافظة متاحة للشحن"
            hint="لو اتقفلت، الشيك أوت عليها هيترفض."
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(resetTarget)}
        title={`ترجّع شحن ${resetTarget?.nameAr} للافتراضي؟`}
        body={`هيرجع السعر ${money(resetTarget?.defaultFee ?? 0)} والمدة «${resetTarget?.defaultEtaAr ?? ""}»، وهيتشال التعديل اليدوي.`}
        confirmLabel="إرجاع للافتراضي"
        tone="primary"
        busy={resetting}
        onCancel={() => setResetTarget(null)}
        onConfirm={() => void confirmReset()}
      />
    </div>
  );
}

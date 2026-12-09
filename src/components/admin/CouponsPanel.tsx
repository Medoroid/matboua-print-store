"use client";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Pencil, Plus, Trash2 } from "lucide-react";
import { ApiError, errorMessage } from "@/lib/api";
import {
  adminCoupons,
  createAdminCoupon,
  deleteAdminCoupon,
  isEndpointMissing,
  isSessionError,
  patchAdminCoupon,
  type AdminCoupon,
  type CouponInput,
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
  SelectInput,
  StatusNote,
  TableSkeleton,
  TextInput,
  Toggle,
} from "./ui";

const TYPES = [
  { value: "percent", label: "نسبة مئوية (%)" },
  { value: "fixed", label: "مبلغ ثابت (ج.م)" },
];

function emptyDraft(): CouponInput & { code: string } {
  return { code: "", type: "percent", value: 10, minSubtotal: 0, active: true };
}

export function CouponsPanel() {
  const { token, revision, expire } = useAdmin();
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCoupon | null>(null);
  const [draft, setDraft] = useState<CouponInput & { code: string }>(emptyDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminCoupon | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    void (async () => {
      try {
        const next = await adminCoupons(token);
        if (!cancelled) {
          setCoupons(next);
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

  const summary = useMemo(() => {
    const active = coupons.filter((coupon) => coupon.active).length;
    return { total: coupons.length, active };
  }, [coupons]);

  function openCreate() {
    setEditing(null);
    setDraft(emptyDraft());
    setErrors({});
    setEditorOpen(true);
  }

  function openEdit(coupon: AdminCoupon) {
    setEditing(coupon);
    setDraft({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      minSubtotal: coupon.minSubtotal,
      active: coupon.active,
    });
    setErrors({});
    setEditorOpen(true);
  }

  async function save() {
    if (!token) return;
    const nextErrors: Record<string, string> = {};
    const code = draft.code.trim().toUpperCase();
    if (!/^[A-Z0-9_-]{3,24}$/.test(code)) nextErrors.code = "الكود 3 إلى 24 حرف إنجليزي أو رقم أو _ أو -.";
    if (!Number.isInteger(draft.value) || draft.value < 1) nextErrors.value = "القيمة رقم صحيح أكبر من صفر.";
    if (draft.type === "percent" && draft.value > 90) nextErrors.value = "النسبة القصوى 90%.";
    if (!Number.isInteger(draft.minSubtotal) || draft.minSubtotal < 0) nextErrors.minSubtotal = "الحد الأدنى صفر أو أكثر.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      if (editing) {
        const updated = await patchAdminCoupon(token, editing.code, {
          type: draft.type,
          value: draft.value,
          minSubtotal: draft.minSubtotal,
          active: draft.active,
        });
        setCoupons((current) => current.map((item) => (item.code === updated.code ? updated : item)));
        setNotice(`تم حفظ الكوبون ${updated.code}`);
      } else {
        const created = await createAdminCoupon(token, {
          code,
          type: draft.type,
          value: draft.value,
          minSubtotal: draft.minSubtotal,
          active: draft.active,
        });
        setCoupons((current) => [...current, created].sort((a, b) => a.code.localeCompare(b.code)));
        setNotice(`تم إنشاء الكوبون ${created.code}`);
      }
      setEditorOpen(false);
      setEditing(null);
    } catch (cause) {
      if (isSessionError(cause)) {
        expire();
        return;
      }
      if (cause instanceof ApiError && cause.status === 409) {
        setErrors({ code: "الكود مستخدم قبل كده — اختار كود تاني." });
        setError("فيه كوبون بنفس الكود.");
      } else if (cause instanceof ApiError && cause.fields) {
        setErrors(cause.fields);
        setError(errorMessage(cause));
      } else {
        setError(errorMessage(cause));
      }
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!token || !deleteTarget) return;
    setDeleting(true);
    setError(null);
    setNotice(null);
    try {
      await deleteAdminCoupon(token, deleteTarget.code);
      setCoupons((current) => current.filter((item) => item.code !== deleteTarget.code));
      setNotice(`تم حذف الكوبون ${deleteTarget.code}`);
      setDeleteTarget(null);
    } catch (cause) {
      if (isSessionError(cause)) {
        expire();
        return;
      }
      setError(errorMessage(cause));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  const buttons = (
    <button type="button" onClick={openCreate} className="btn btn-violet btn-sm">
      <Plus size={16} aria-hidden="true" /> إضافة كوبون
    </button>
  );

  if (pending) {
    return (
      <div>
        <PageHeader title="الكوبونات" description="أكواد خصم بتتطبق في السلة." />
        <PendingApiCard
          title="إدارة الكوبونات"
          body="الشاشة جاهزة، لكن مسارات الكوبونات لسه مش منشورة على الـAPI الحي."
          endpoints={[
            "GET /api/admin/coupons",
            "POST /api/admin/coupons",
            "PATCH /api/admin/coupons/:code",
            "DELETE /api/admin/coupons/:code",
          ]}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="الكوبونات"
        description={
          summary.total
            ? `${summary.total} كوبون — ${summary.active} مفعّل. الكوبونات المعطلة بتترفض في الشيك أوت.`
            : "أكواد خصم بنسبة أو بمبلغ ثابت، مع حد أدنى للسلة."
        }
        actions={buttons}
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

      <div className="overflow-x-auto border border-line bg-white">
        <table className="admin-table w-full text-sm min-w-[720px]">
          <thead>
            <tr>
              <th>الكود</th>
              <th>النوع</th>
              <th>القيمة</th>
              <th>الحد الأدنى</th>
              <th>الحالة</th>
              <th aria-label="إجراءات" className="text-end">
                إجراء
              </th>
            </tr>
          </thead>
          {loading ? (
            <TableSkeleton rows={5} columns={6} />
          ) : (
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon.code}>
                  <td>
                    <code className="font-bold text-ink" dir="ltr">
                      {coupon.code}
                    </code>
                  </td>
                  <td className="text-xs">{coupon.type === "percent" ? "نسبة" : "مبلغ ثابت"}</td>
                  <td className="tabular">
                    {coupon.type === "percent" ? `${coupon.value}%` : money(coupon.value)}
                  </td>
                  <td className="tabular">{coupon.minSubtotal > 0 ? money(coupon.minSubtotal) : "بدون"}</td>
                  <td>
                    <span className={`admin-chip ${coupon.active ? "admin-chip-delivered" : "admin-chip-cancelled"}`}>
                      {coupon.active ? "مفعّل" : "معطّل"}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(coupon)}
                        className="admin-icon-action"
                        aria-label={`تعديل ${coupon.code}`}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(coupon)}
                        className="admin-icon-action danger"
                        aria-label={`حذف ${coupon.code}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
        {!loading && !coupons.length ? (
          <EmptyState
            title="مفيش كوبونات"
            body="ضيف كود خصم عشان تجذب أول طلب."
            action={buttons}
          />
        ) : null}
      </div>

      <Modal
        open={editorOpen}
        size="md"
        busy={saving}
        onClose={() => setEditorOpen(false)}
        title={editing ? `تعديل ${editing.code}` : "إضافة كوبون"}
        description={editing ? "الكود نفسه ثابت؛ الحقول الباقية بتتعدل." : "الكود بيتحول لحروف كبيرة تلقائيًا."}
        footer={
          <div className="flex justify-end gap-2 w-full">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setEditorOpen(false)}
              disabled={saving}
            >
              إلغاء
            </button>
            <button type="button" className="btn btn-violet btn-sm" onClick={() => void save()} disabled={saving}>
              {saving ? "بنحفظ…" : editing ? "حفظ" : "إنشاء"}
            </button>
          </div>
        }
      >
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="الكود" required error={errors.code} ltr>
              {(id) => (
                <TextInput
                  id={id}
                  value={draft.code}
                  onChange={(code) => setDraft({ ...draft, code: code.toUpperCase() })}
                  dir="ltr"
                  maxLength={24}
                  placeholder="GALAXY10"
                  invalid={Boolean(errors.code)}
                  disabled={Boolean(editing)}
                />
              )}
            </Field>
            <Field label="النوع" required>
              {(id) => (
                <SelectInput
                  id={id}
                  value={draft.type}
                  onChange={(type) => setDraft({ ...draft, type: type as CouponInput["type"] })}
                  options={TYPES}
                />
              )}
            </Field>
            <Field
              label={draft.type === "percent" ? "النسبة %" : "المبلغ ج.م"}
              required
              error={errors.value}
              hint={draft.type === "percent" ? "من 1 إلى 90." : "مبلغ ثابت بالجنيه، بينزل من إجمالي السلة."}
            >
              {(id) => (
                <TextInput
                  id={id}
                  value={String(draft.value)}
                  onChange={(value) => setDraft({ ...draft, value: Number(value) || 0 })}
                  dir="ltr"
                  invalid={Boolean(errors.value)}
                />
              )}
            </Field>
            <Field label="الحد الأدنى للسلة" error={errors.minSubtotal} hint="صفر يعني بدون حد أدنى.">
              {(id) => (
                <TextInput
                  id={id}
                  value={String(draft.minSubtotal)}
                  onChange={(minSubtotal) => setDraft({ ...draft, minSubtotal: Number(minSubtotal) || 0 })}
                  dir="ltr"
                  invalid={Boolean(errors.minSubtotal)}
                />
              )}
            </Field>
          </div>
          <Toggle
            checked={draft.active}
            onChange={(active) => setDraft({ ...draft, active })}
            label="مفعّل"
            hint="لو اتقفل، الشيك أوت بيرفض الكود برسالة كوبون غير صالح."
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`تحذف الكوبون ${deleteTarget?.code}؟`}
        body="حذف الكوبون مش بيأثر على الطلبات القديمة، بس الكود هيتوقف فورًا."
        confirmLabel="حذف الكوبون"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}

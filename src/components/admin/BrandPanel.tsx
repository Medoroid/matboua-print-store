"use client";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Plus, Trash2 } from "lucide-react";
import { assetUrl, errorMessage, type Brand } from "@/lib/api";
import {
  adminBrand,
  isEndpointMissing,
  isSessionError,
  patchAdminBrand,
  type AdminBrand,
  type BrandType,
} from "@/lib/admin";
import { useAdmin } from "./AdminProvider";
import { Field, PageHeader, StatusNote, TextArea, TextInput } from "./ui";

type ColorRow = { key: string; value: string };
type PaymentRow = { code: string; labelAr: string };

type Draft = {
  name: string;
  nameAr: string;
  taglineAr: string;
  taglineEn: string;
  logo: string;
  type: BrandType;
  hoursAr: string;
  pickupNote: string;
  shopPhone: string;
  whatsapp: string;
  supportEmail: string;
  address: string;
  freeShippingFrom: string;
  instapayName: string;
  instapayNumber: string;
  colors: ColorRow[];
  payments: PaymentRow[];
  marks: string;
};

function draftFrom(brand: AdminBrand | Brand | null | undefined): Draft {
  const colors = Object.entries(brand?.colors || {}).map(([key, value]) => ({ key, value }));
  return {
    name: brand?.name || "",
    nameAr: brand?.nameAr || "",
    taglineAr: brand?.taglineAr || "",
    taglineEn: brand?.taglineEn || "",
    logo: brand?.logo || "",
    type: brand?.type || { arabic: "", display: "", latin: "" },
    hoursAr: brand?.hoursAr || "",
    pickupNote: brand?.pickupNote || "",
    shopPhone: brand?.shopPhone || "",
    whatsapp: brand?.whatsapp || "",
    supportEmail: brand?.supportEmail || "",
    address: brand?.address || "",
    freeShippingFrom: brand ? String(brand.freeShippingFrom ?? "") : "",
    instapayName: brand?.instapay?.name || "",
    instapayNumber: brand?.instapay?.number || "",
    colors,
    payments: (brand?.payments || []).map((item) => ({ code: item.code, labelAr: item.labelAr })),
    marks: (brand?.marks || []).join(", "),
  };
}

export function BrandPanel() {
  const { token, brand, revision, expire } = useAdmin();
  const [live, setLive] = useState<AdminBrand | null>(null);
  const [pending, setPending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => draftFrom(brand));

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    void (async () => {
      try {
        const next = await adminBrand(token);
        if (!cancelled) {
          setLive(next);
          setDraft(draftFrom(next));
          setPending(false);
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

  const initial = useMemo(() => JSON.stringify(draftFrom(live || brand)), [live, brand]);
  const dirty = JSON.stringify(draft) !== initial;

  function patch(next: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...next }));
  }

  async function save() {
    if (!token) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const colors = Object.fromEntries(
        draft.colors.filter((row) => row.key.trim() && row.value.trim()).map((row) => [row.key.trim(), row.value.trim()]),
      );
      const saved = await patchAdminBrand(token, {
        name: draft.name.trim(),
        nameAr: draft.nameAr.trim(),
        taglineAr: draft.taglineAr.trim(),
        taglineEn: draft.taglineEn.trim(),
        logo: draft.logo.trim(),
        type: draft.type,
        hoursAr: draft.hoursAr.trim(),
        pickupNote: draft.pickupNote.trim(),
        shopPhone: draft.shopPhone.trim(),
        whatsapp: draft.whatsapp.trim(),
        supportEmail: draft.supportEmail.trim(),
        address: draft.address.trim(),
        freeShippingFrom: Number(draft.freeShippingFrom) || 0,
        instapay: {
          name: draft.instapayName.trim(),
          number: draft.instapayNumber.trim(),
          ready: Boolean(draft.instapayNumber.trim()),
        },
        colors,
        payments: draft.payments.filter((row) => row.code.trim() && row.labelAr.trim()),
        marks: draft.marks
          .split(",")
          .map((mark) => mark.trim())
          .filter(Boolean),
      });
      setLive(saved);
      setDraft(draftFrom(saved));
      setNotice("تم حفظ الهوية — المتجر بيعكس التعديل فورًا.");
    } catch (cause) {
      if (isSessionError(cause)) {
        expire();
        return;
      }
      if (isEndpointMissing(cause)) {
        setPending(true);
        setError("مسار حفظ الهوية مش منشور على الـAPI بعد.");
        return;
      }
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="الهوية والبراند"
        description="الاسم والألوان والخطوط وبيانات التواصل. دي نفس الإعدادات اللي بتظهر للعميل."
      />

      {error ? (
        <div className="api-notice mb-4" role="alert">
          <AlertTriangle size={18} className="shrink-0" aria-hidden="true" />
          <span className="flex-1">{error}</span>
        </div>
      ) : null}
      {pending ? (
        <div className="mb-4">
          <StatusNote tone="info">
            العرض من الهوية المنشورة حاليًا. الحفظ بيتفعّل أول ما مسار{" "}
            <code dir="ltr">PATCH /api/admin/brand</code> يُنشر.
          </StatusNote>
        </div>
      ) : null}
      {notice ? (
        <div className="mb-4">
          <StatusNote tone="ok">{notice}</StatusNote>
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-4 max-w-3xl">
          <div className="skeleton h-14 w-full" />
          <div className="skeleton h-40 w-full" />
          <div className="skeleton h-32 w-full" />
        </div>
      ) : (
        <form
          className="grid gap-6 max-w-3xl"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <fieldset className="admin-subcard grid gap-4">
            <legend className="font-bold text-ink mb-1">الاسم والشعار</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="الاسم العربي" required>
                {(id) => <TextInput id={id} value={draft.nameAr} onChange={(nameAr) => patch({ nameAr })} />}
              </Field>
              <Field label="الاسم اللاتيني" required>
                {(id) => <TextInput id={id} value={draft.name} onChange={(name) => patch({ name })} dir="ltr" />}
              </Field>
              <Field label="الشعار الأعلى (عربي)">
                {(id) => <TextInput id={id} value={draft.taglineAr} onChange={(taglineAr) => patch({ taglineAr })} />}
              </Field>
              <Field label="الشعار الأعلى (لاتيني)">
                {(id) => <TextInput id={id} value={draft.taglineEn} onChange={(taglineEn) => patch({ taglineEn })} dir="ltr" />}
              </Field>
            </div>
            <Field label="رابط الشعار" hint="مسار نسبي على الـAPI أو رابط https كامل." ltr>
              {(id) => <TextInput id={id} value={draft.logo} onChange={(logo) => patch({ logo })} dir="ltr" placeholder="/brand/logo.jpeg" />}
            </Field>
            {draft.logo ? (
              <div className="admin-logo-preview">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={/^https?:/i.test(draft.logo) ? draft.logo : assetUrl(draft.logo)} alt="معاينة الشعار" />
              </div>
            ) : null}
          </fieldset>

          <fieldset className="admin-subcard grid gap-4">
            <legend className="font-bold text-ink mb-1">الخطوط</legend>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="خط العناوين">
                {(id) => <TextInput id={id} value={draft.type.arabic} onChange={(arabic) => patch({ type: { ...draft.type, arabic } })} />}
              </Field>
              <Field label="خط العرض">
                {(id) => <TextInput id={id} value={draft.type.display} onChange={(display) => patch({ type: { ...draft.type, display } })} />}
              </Field>
              <Field label="خط اللاتيني">
                {(id) => <TextInput id={id} value={draft.type.latin} onChange={(latin) => patch({ type: { ...draft.type, latin } })} dir="ltr" />}
              </Field>
            </div>
          </fieldset>

          <fieldset className="admin-subcard grid gap-3">
            <div className="flex items-center justify-between gap-3">
              <legend className="font-bold text-ink">الألوان</legend>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => patch({ colors: [...draft.colors, { key: "", value: "#000000" }] })}
              >
                <Plus size={15} aria-hidden="true" /> ضيف لون
              </button>
            </div>
            {draft.colors.map((row, index) => (
              <div key={index} className="admin-row">
                <TextInput
                  value={row.key}
                  onChange={(key) => patch({ colors: draft.colors.map((item, i) => (i === index ? { ...item, key } : item)) })}
                  placeholder="violet"
                  dir="ltr"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    className="admin-color-input"
                    aria-label={`لون ${row.key || index + 1}`}
                    value={/^#[0-9A-Fa-f]{6}$/.test(row.value) ? row.value : "#000000"}
                    onChange={(event) => patch({ colors: draft.colors.map((item, i) => (i === index ? { ...item, value: event.target.value } : item)) })}
                  />
                  <TextInput
                    value={row.value}
                    onChange={(value) => patch({ colors: draft.colors.map((item, i) => (i === index ? { ...item, value } : item)) })}
                    dir="ltr"
                    placeholder="#8A3BEA"
                  />
                </div>
                <button
                  type="button"
                  className="admin-row-remove"
                  aria-label="شيل اللون"
                  onClick={() => patch({ colors: draft.colors.filter((_, i) => i !== index) })}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
            {!draft.colors.length ? <p className="text-sm text-muted">مفيش ألوان مخصصة.</p> : null}
          </fieldset>

          <fieldset className="admin-subcard grid gap-4">
            <legend className="font-bold text-ink mb-1">التواصل</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="رقم الهاتف" hint="سيبه فاضي لإخفائه من المتجر." ltr>
                {(id) => <TextInput id={id} value={draft.shopPhone} onChange={(shopPhone) => patch({ shopPhone })} dir="ltr" />}
              </Field>
              <Field label="واتساب" ltr>
                {(id) => <TextInput id={id} value={draft.whatsapp} onChange={(whatsapp) => patch({ whatsapp })} dir="ltr" />}
              </Field>
              <Field label="بريد الدعم" ltr>
                {(id) => <TextInput id={id} value={draft.supportEmail} onChange={(supportEmail) => patch({ supportEmail })} dir="ltr" />}
              </Field>
              <Field label="ساعات العمل">
                {(id) => <TextInput id={id} value={draft.hoursAr} onChange={(hoursAr) => patch({ hoursAr })} />}
              </Field>
            </div>
            <Field label="العنوان">
              {(id) => <TextArea id={id} value={draft.address} onChange={(address) => patch({ address })} rows={2} />}
            </Field>
            <Field label="ملاحظة الاستلام">
              {(id) => <TextArea id={id} value={draft.pickupNote} onChange={(pickupNote) => patch({ pickupNote })} rows={2} />}
            </Field>
          </fieldset>

          <fieldset className="admin-subcard grid gap-4">
            <legend className="font-bold text-ink mb-1">الشحن والدفع</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="حد الشحن المجاني (ج.م)" hint="صفر يعني إيقاف العرض." ltr>
                {(id) => (
                  <TextInput id={id} value={draft.freeShippingFrom} onChange={(freeShippingFrom) => patch({ freeShippingFrom })} dir="ltr" />
                )}
              </Field>
              <Field label="اسم حساب إنستاباي">
                {(id) => <TextInput id={id} value={draft.instapayName} onChange={(instapayName) => patch({ instapayName })} />}
              </Field>
              <Field label="رقم إنستاباي" hint="فاضي = إنستاباي مخفي من الدفع." ltr>
                {(id) => <TextInput id={id} value={draft.instapayNumber} onChange={(instapayNumber) => patch({ instapayNumber })} dir="ltr" />}
              </Field>
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-muted">طرق الدفع</span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => patch({ payments: [...draft.payments, { code: "", labelAr: "" }] })}
                >
                  <Plus size={15} aria-hidden="true" /> ضيف طريقة
                </button>
              </div>
              {draft.payments.map((row, index) => (
                <div key={index} className="admin-row">
                  <TextInput
                    value={row.code}
                    onChange={(code) => patch({ payments: draft.payments.map((item, i) => (i === index ? { ...item, code } : item)) })}
                    placeholder="cod"
                    dir="ltr"
                  />
                  <TextInput
                    value={row.labelAr}
                    onChange={(labelAr) => patch({ payments: draft.payments.map((item, i) => (i === index ? { ...item, labelAr } : item)) })}
                    placeholder="الدفع عند الاستلام"
                  />
                  <button
                    type="button"
                    className="admin-row-remove"
                    aria-label="شيل طريقة الدفع"
                    onClick={() => patch({ payments: draft.payments.filter((_, i) => i !== index) })}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <Field label="كلمات/علامات الهوية" hint="افصل بينها بفاصلة.">
              {(id) => <TextInput id={id} value={draft.marks} onChange={(marks) => patch({ marks })} />}
            </Field>
          </fieldset>

          <div className="admin-savebar">
            <span className="text-sm font-semibold text-ink">
              {dirty ? "تغييرات غير محفوظة" : "كل التغييرات محفوظة"}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-ghost btn-sm text-ink"
                disabled={!dirty || saving}
                onClick={() => setDraft(draftFrom(live || brand))}
              >
                تراجع
              </button>
              <button type="submit" className="btn btn-violet btn-sm" disabled={!dirty || saving}>
                {saving ? "بنحفظ…" : "حفظ الهوية"}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

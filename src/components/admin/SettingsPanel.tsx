"use client";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { errorMessage } from "@/lib/api";
import { adminSettings, isSessionError, patchAdminSettings, type AdminSettings } from "@/lib/admin";
import { useAdmin } from "./AdminProvider";
import { Field, PageHeader, StatusNote, TextArea, TextInput } from "./ui";

const FIELDS: { key: string; label: string; hint?: string; ltr?: boolean; textarea?: boolean }[] = [
  { key: "shopPhone", label: "رقم الهاتف", hint: "يظهر في الفوتر وصفحة التواصل. سيبه فاضي لإخفائه.", ltr: true },
  { key: "whatsapp", label: "واتساب", ltr: true },
  { key: "supportEmail", label: "بريد الدعم", ltr: true },
  { key: "hoursAr", label: "ساعات العمل" },
  { key: "address", label: "عنوان الورشة / الاستلام", textarea: true },
  { key: "pickupNote", label: "ملاحظة الاستلام", textarea: true },
  { key: "freeShippingFrom", label: "حد الشحن المجاني (ج.م)", hint: "الشحن مجاني من الرقم ده وأعلى.", ltr: true },
  { key: "instapayNumber", label: "رقم إنستاباي", ltr: true },
  { key: "instapayName", label: "اسم حساب إنستاباي" },
];

export function SettingsPanel() {
  const { token, revision, expire } = useAdmin();
  const [settings, setSettings] = useState<AdminSettings>({});
  const [saved, setSaved] = useState<AdminSettings>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    void (async () => {
      try {
        const next = await adminSettings(token);
        if (!cancelled) {
          setSettings(next);
          setSaved(next);
          setError(null);
        }
      } catch (cause) {
        if (isSessionError(cause)) {
          expire();
          return;
        }
        if (!cancelled) setError(errorMessage(cause));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, revision, expire]);

  const dirty = useMemo(() => JSON.stringify(settings) !== JSON.stringify(saved), [settings, saved]);

  async function save() {
    if (!token) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const next = await patchAdminSettings(token, settings);
      setSettings(next);
      setSaved(next);
      setNotice("تم حفظ الإعدادات");
    } catch (cause) {
      if (isSessionError(cause)) {
        expire();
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
        title="الإعدادات"
        description="بيانات التواصل والشحن والدفع. اسم العلامة والشعار من صفحة الهوية."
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

      {loading ? (
        <div className="grid gap-4 max-w-2xl">
          <div className="skeleton h-14 w-full" />
          <div className="skeleton h-14 w-full" />
          <div className="skeleton h-32 w-full" />
        </div>
      ) : (
        <form
          className="admin-subcard grid gap-4 max-w-2xl"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          {FIELDS.map((field) => (
            <Field key={field.key} label={field.label} hint={field.hint} ltr={field.ltr}>
              {(id) =>
                field.textarea ? (
                  <TextArea
                    id={id}
                    value={settings[field.key] || ""}
                    onChange={(value) => setSettings({ ...settings, [field.key]: value })}
                    rows={2}
                  />
                ) : (
                  <TextInput
                    id={id}
                    value={settings[field.key] || ""}
                    onChange={(value) => setSettings({ ...settings, [field.key]: value })}
                    dir={field.ltr ? "ltr" : undefined}
                  />
                )
              }
            </Field>
          ))}

          <div className="flex items-center gap-3 pt-2">
            <button type="submit" className="btn btn-violet" disabled={!dirty || saving}>
              {saving ? "بنحفظ…" : "حفظ الإعدادات"}
            </button>
            {dirty ? <span className="text-xs font-semibold text-pink-deep">تغييرات غير محفوظة</span> : null}
          </div>
        </form>
      )}
    </div>
  );
}

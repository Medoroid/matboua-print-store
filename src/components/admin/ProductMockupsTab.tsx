"use client";
import { useEffect, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { assetUrl, errorMessage, uploadArtwork } from "@/lib/api";
import {
  adminProductMockups,
  createAdminMockup,
  deleteAdminMockup,
  isEndpointMissing,
  isSessionError,
  type AdminProduct,
} from "@/lib/admin";
import { DEFAULT_MOCKUP_POSITION, type ProductMockup, type ProductMockupPosition } from "@/lib/mockups";
import { Field, PendingApiCard, SelectInput, StatusNote, TextArea, TextInput } from "./ui";

const ANGLES = [
  { value: "front", label: "أمامي" },
  { value: "back", label: "خلفي" },
  { value: "side", label: "جانبي" },
  { value: "detail", label: "تفاصيل" },
  { value: "lifestyle", label: "استخدام" },
];

/**
 * The admin contract stores `position` as a free-form JSON object, documented as
 * {x, y, width, height, rotate}. The editor controls are x/y/scale/rotation, so
 * map scale onto width+height and rotation onto rotate on the way out.
 */
function contractPosition(position: ProductMockupPosition) {
  return {
    x: position.x,
    y: position.y,
    width: position.scale,
    height: position.scale,
    rotate: position.rotation,
  };
}

export function ProductMockupsTab({
  token,
  product,
  expire,
}: {
  token: string;
  product: AdminProduct | null;
  expire: () => void;
}) {
  const [mockups, setMockups] = useState<ProductMockup[]>(product?.mockups || []);
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [angle, setAngle] = useState("front");
  const [imageUrl, setImageUrl] = useState("");
  const [maskSvg, setMaskSvg] = useState("");
  const [position, setPosition] = useState(DEFAULT_MOCKUP_POSITION);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (!product) return;
    let cancelled = false;
    void (async () => {
      try {
        const list = await adminProductMockups(token, product.id);
        if (!cancelled) setMockups(list);
      } catch (cause) {
        if (isSessionError(cause)) {
          expire();
          return;
        }
        if (!cancelled && isEndpointMissing(cause)) setPending(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [product, token, expire]);

  if (!product) {
    return (
      <StatusNote tone="info">
        احفظ المنتج الأول، وبعدها تقدر تضيف قوالب العرض (mockups) وتحدد منطقة الطباعة.
      </StatusNote>
    );
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const result = await uploadArtwork(file);
      setImageUrl(result.url);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setUploading(false);
    }
  }

  async function addMockup() {
    setError(null);
    setNotice(null);
    if (!imageUrl.trim()) {
      setError("ارفع صورة المنتج الأساسية للـmockup أو الصق رابطها.");
      return;
    }
    setSaving(true);
    try {
      await createAdminMockup(token, product!.id, {
        angle,
        imageUrl: imageUrl.trim(),
        maskSvg: maskSvg.trim() || null,
        position: contractPosition(position),
      });
      setMockups(await adminProductMockups(token, product!.id));
      setImageUrl("");
      setMaskSvg("");
      setPosition(DEFAULT_MOCKUP_POSITION);
      setNotice("تمت إضافة القالب");
    } catch (cause) {
      if (isSessionError(cause)) {
        expire();
        return;
      }
      setError(isEndpointMissing(cause) ? "مسار الموكاب مش منشور على الـAPI بعد." : errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  async function remove(mockupId: string) {
    setError(null);
    setDeleting(mockupId);
    try {
      await deleteAdminMockup(token, mockupId);
      setMockups((current) => current.filter((item) => item.id !== mockupId));
      setNotice("تم حذف القالب");
    } catch (cause) {
      if (isSessionError(cause)) {
        expire();
        return;
      }
      setError(errorMessage(cause));
    } finally {
      setDeleting(null);
    }
  }

  if (pending) {
    return (
      <PendingApiCard
        title="قوالب العرض (mockups)"
        body="محرر القوالب جاهز في الواجهة، لكن مسارات الحفظ على الـAPI لسه مش منشورة. أول ما تُنشر، هتظهر القوالب هنا وتشتغل من غير تعديل كود."
        endpoints={[
          "GET /api/admin/products/:id/mockups",
          "POST /api/admin/products/:id/mockups",
          "DELETE /api/admin/mockups/:id",
        ]}
      />
    );
  }

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-xs font-bold text-muted mb-2">
          القوالب الحالية {loading ? "(بنحمّل…)" : `(${mockups.length})`}
        </p>
        {mockups.length ? (
          <ul className="admin-mockup-list">
            {mockups.map((mockup) => (
              <li key={mockup.id}>
                <div className="admin-mockup-thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={assetUrl(mockup.imageUrl)} alt={mockup.angleAr} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm">{mockup.angleAr}</p>
                  <p className="text-xs text-muted">
                    منطقة الطباعة: {mockup.maskSvg ? "قناع مخصص" : "المستطيل الافتراضي"} · تكبير{" "}
                    {Math.round(mockup.position.scale * 100)}%
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void remove(mockup.id)}
                  disabled={deleting === mockup.id}
                  className="btn btn-ghost btn-sm text-pink-deep"
                  aria-label={`حذف قالب ${mockup.angleAr}`}
                >
                  {deleting === mockup.id ? (
                    <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Trash2 size={16} aria-hidden="true" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted border border-dashed border-line p-6 text-center">
            مفيش قوالب لسه. ضيف أول قالب من تحت.
          </p>
        )}
      </div>

      <div className="admin-subcard">
        <p className="font-bold text-ink mb-4">إضافة قالب عرض</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="الزاوية">
            {(id) => <SelectInput id={id} value={angle} onChange={setAngle} options={ANGLES} />}
          </Field>
          <Field label="صورة القالب" hint="صورة المنتج الأساسية (كانفس، مج، تيشيرت…) بجودة عالية.">
            {(id) => (
              <div className="flex gap-2">
                <TextInput id={id} value={imageUrl} onChange={setImageUrl} dir="ltr" placeholder="/media/mockups/canvas.png" />
                <label className="btn btn-outline btn-sm cursor-pointer whitespace-nowrap">
                  {uploading ? (
                    <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <ImagePlus size={16} aria-hidden="true" />
                  )}
                  رفع
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    disabled={uploading}
                    onChange={(event) => void upload(event.target.files?.[0])}
                  />
                </label>
              </div>
            )}
          </Field>
        </div>

        <div className="mt-4">
          <Field
            label="قناع منطقة الطباعة (SVG)"
            hint={
              'اختياري. سيبه فاضي لاستخدام مستطيل افتراضي. مثال: <svg viewBox="0 0 100 100"><rect width="100" height="100" rx="8"/></svg>'
            }
          >
            {(id) => <TextArea id={id} value={maskSvg} onChange={setMaskSvg} rows={3} />}
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-4 mt-4">
          <Slider label="أفقي" value={position.x} min={0} max={1} step={0.01} onChange={(x) => setPosition({ ...position, x })} />
          <Slider label="رأسي" value={position.y} min={0} max={1} step={0.01} onChange={(y) => setPosition({ ...position, y })} />
          <Slider label="تكبير" value={position.scale} min={0.1} max={1.4} step={0.01} onChange={(scale) => setPosition({ ...position, scale })} />
          <Slider label="تدوير" value={position.rotation} min={-45} max={45} step={1} onChange={(rotation) => setPosition({ ...position, rotation })} />
        </div>

        {error ? (
          <p className="text-[12.5px] text-pink-deep mt-3" role="alert">
            {error}
          </p>
        ) : null}
        {notice ? (
          <div className="mt-3">
            <StatusNote tone="ok">{notice}</StatusNote>
          </div>
        ) : null}

        <button type="button" onClick={() => void addMockup()} disabled={saving} className="btn btn-violet btn-sm mt-4">
          {saving ? (
            <>
              <Loader2 size={16} className="animate-spin" aria-hidden="true" /> بنحفظ…
            </>
          ) : (
            "أضف القالب"
          )}
        </button>
      </div>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="block text-[11px] font-bold text-muted mb-1">
        {label}: <span className="tabular">{step < 1 ? value.toFixed(2) : Math.round(value)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="admin-range"
      />
    </label>
  );
}

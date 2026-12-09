"use client";
import { useMemo, useState } from "react";
import { AlertTriangle, Loader2, Plus, Trash2 } from "lucide-react";
import { ApiError, errorMessage } from "@/lib/api";
import {
  createAdminProduct,
  isSessionError,
  patchAdminProduct,
  VISUAL_ACCENTS,
  VISUAL_MARKS,
  type AdminProduct,
  type ProductInput,
  type VisualAccent,
  type VisualMark,
} from "@/lib/admin";
import { useAdmin } from "./AdminProvider";
import { ProductGallery } from "./ProductGallery";
import { ProductMockupsTab } from "./ProductMockupsTab";
import { Field, Modal, SelectInput, StatusNote, TextArea, TextInput, Toggle, ConfirmDialog } from "./ui";

const GALLERY_PREFIX = "__gallery_";

type Row = { code: string; labelAr: string; price: string; hex: string };
type FontRow = { code: string; labelAr: string };

type Draft = {
  slug: string;
  categorySlug: string;
  nameAr: string;
  nameEn: string;
  summaryAr: string;
  descriptionAr: string;
  fulfillment: "pod" | "stock";
  basePrice: string;
  compareAt: string;
  badge: string;
  image: string;
  leadDays: string;
  stock: string;
  featured: boolean;
  brandId: string;
  options: {
    printMode: "upload" | "text" | "either" | "none";
    textMax: string;
    fonts: FontRow[];
    sizes: Row[];
    colors: Row[];
    extras: Row[];
  };
  specs: { key: string; value: string }[];
  visual: { mark: VisualMark; accent: VisualAccent };
};

type Tab = "basic" | "options" | "specs" | "images" | "mockups";

const TABS: { id: Tab; label: string }[] = [
  { id: "basic", label: "البيانات الأساسية" },
  { id: "options", label: "الخيارات والمقاسات" },
  { id: "specs", label: "المواصفات" },
  { id: "images", label: "الصور" },
  { id: "mockups", label: "قوالب العرض" },
];

const PRINT_MODES = [
  { value: "either", label: "رفع أو نص" },
  { value: "upload", label: "رفع تصميم" },
  { value: "text", label: "نص مطبوع" },
  { value: "none", label: "بدون تخصيص" },
];

const FULFILLMENTS = [
  { value: "pod", label: "حسب الطلب (POD)" },
  { value: "stock", label: "جاهز من المخزون" },
];

const MARKS = VISUAL_MARKS.map((value) => ({ value, label: value }));
const ACCENTS = VISUAL_ACCENTS.map((value) => ({ value, label: value }));

export function readGallery(specs: Record<string, string>) {
  return Object.keys(specs)
    .filter((key) => key.startsWith(GALLERY_PREFIX))
    .sort(
      (a, b) => Number(a.slice(GALLERY_PREFIX.length)) - Number(b.slice(GALLERY_PREFIX.length)),
    )
    .map((key) => specs[key])
    .filter(Boolean);
}

function withoutGallery(specs: Record<string, string>) {
  return Object.fromEntries(Object.entries(specs).filter(([key]) => !key.startsWith(GALLERY_PREFIX)));
}

function withGallery(specs: Record<string, string>, gallery: string[]) {
  const base = withoutGallery(specs);
  gallery.forEach((url, index) => {
    base[`${GALLERY_PREFIX}${index + 1}`] = url;
  });
  return base;
}

function emptyRow(): Row {
  return { code: "", labelAr: "", price: "0", hex: "" };
}

function draftFromProduct(
  product: AdminProduct | null,
  categories: { value: string; label: string }[],
): Draft {
  if (!product) {
    return {
      slug: "",
      categorySlug: categories[0]?.value || "",
      nameAr: "",
      nameEn: "",
      summaryAr: "",
      descriptionAr: "",
      fulfillment: "pod",
      basePrice: "",
      compareAt: "",
      badge: "",
      image: "",
      leadDays: "3",
      stock: "",
      featured: false,
      brandId: "",
      options: {
        printMode: "either",
        textMax: "30",
        fonts: [],
        sizes: [{ code: "one-size", labelAr: "مقاس واحد", price: "0", hex: "" }],
        colors: [],
        extras: [],
      },
      specs: [],
      visual: { mark: "frame", accent: "violet" },
    };
  }

  const toRows = (items: { code: string; labelAr: string; price?: number; hex?: string }[]): Row[] =>
    items.map((item) => ({
      code: item.code,
      labelAr: item.labelAr,
      price: String(item.price ?? 0),
      hex: item.hex || "",
    }));

  return {
    slug: product.slug,
    categorySlug: product.category.slug,
    nameAr: product.nameAr,
    nameEn: product.nameEn,
    summaryAr: product.summaryAr,
    descriptionAr: product.descriptionAr,
    fulfillment: product.fulfillment,
    basePrice: String(product.basePrice),
    compareAt: product.compareAt === null ? "" : String(product.compareAt),
    badge: product.badge || "",
    image: product.image || "",
    leadDays: String(product.leadDays),
    stock: product.stock === null ? "" : String(product.stock),
    featured: product.featured,
    brandId: product.brandId || "",
    options: {
      printMode: product.options.printMode,
      textMax: String(product.options.textMax),
      fonts: product.options.fonts.map((font) => ({ code: font.code, labelAr: font.labelAr })),
      sizes: toRows(product.options.sizes),
      colors: toRows(product.options.colors),
      extras: toRows(product.options.extras),
    },
    specs: Object.entries(withoutGallery(product.specs || {})).map(([key, value]) => ({ key, value })),
    visual: {
      mark: (VISUAL_MARKS as readonly string[]).includes(product.visual.mark)
        ? (product.visual.mark as VisualMark)
        : "frame",
      accent: (VISUAL_ACCENTS as readonly string[]).includes(product.visual.accent)
        ? (product.visual.accent as VisualAccent)
        : "violet",
    },
  };
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function validate(draft: Draft): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!SLUG_RE.test(draft.slug.trim())) errors.slug = "الرابط بحروف إنجليزي صغيرة وأرقام وشرطة بس، مثال: photo-canvas.";
  if (!draft.categorySlug) errors.categorySlug = "اختار القسم.";
  if (draft.nameAr.trim().length < 2) errors.nameAr = "الاسم العربي قصير جدًا.";
  if (draft.nameEn.trim().length < 2) errors.nameEn = "الاسم الإنجليزي قصير جدًا.";
  if (draft.summaryAr.trim().length < 4) errors.summaryAr = "الوصف المختصر قصير جدًا.";
  if (draft.descriptionAr.trim().length < 8) errors.descriptionAr = "الوصف الكامل قصير جدًا.";

  const price = Number(draft.basePrice);
  if (!Number.isInteger(price) || price < 1 || price > 500000) errors.basePrice = "السعر رقم صحيح من 1 لـ500000.";
  if (draft.compareAt.trim()) {
    const compare = Number(draft.compareAt);
    if (!Number.isInteger(compare) || compare < 1) errors.compareAt = "سعر المقارنة رقم صحيح أكبر من صفر.";
  }
  const lead = Number(draft.leadDays);
  if (!Number.isInteger(lead) || lead < 0 || lead > 30) errors.leadDays = "مدة التنفيذ من 0 لـ30 يوم.";
  if (draft.fulfillment === "stock") {
    const stock = Number(draft.stock);
    if (!Number.isInteger(stock) || stock < 0) errors.stock = "المخزون رقم صحيح غير سالب.";
  }
  const textMax = Number(draft.options.textMax);
  if (!Number.isInteger(textMax) || textMax < 0 || textMax > 200) errors.textMax = "حد النص من 0 لـ200 حرف.";

  if (!draft.options.sizes.length) errors.sizes = "ضيف مقاس واحد على الأقل.";
  if (draft.options.sizes.length > 12) errors.sizes = "أقصى عدد مقاسات 12.";
  for (const group of ["sizes", "colors", "extras"] as const) {
    draft.options[group].forEach((row, index) => {
      if (!row.code.trim()) errors[`${group}.${index}.code`] = "الكود مطلوب.";
      if (!row.labelAr.trim()) errors[`${group}.${index}.label`] = "الاسم مطلوب.";
      const rowPrice = Number(row.price || 0);
      if (!Number.isInteger(rowPrice) || rowPrice < 0) errors[`${group}.${index}.price`] = "سعر إضافي غير صالح.";
      if (group === "colors" && row.hex.trim() && !/^#[0-9A-Fa-f]{6}$/.test(row.hex.trim())) {
        errors[`${group}.${index}.hex`] = "اللون بصيغة #RRGGBB.";
      }
    });
  }
  if (draft.options.fonts.length > 6) errors.fonts = "أقصى عدد خطوط 6.";
  draft.options.fonts.forEach((font, index) => {
    if (font.code.length > 20) errors[`fonts.${index}.code`] = "الكود أطول من 20 حرف.";
    if (font.labelAr.length > 40) errors[`fonts.${index}.label`] = "الاسم أطول من 40 حرف.";
  });
  for (const row of draft.specs) {
    if (row.value.length > 400) errors.specs = "قيمة المواصفة أكبر من 400 حرف.";
  }
  return errors;
}

function buildPayload(draft: Draft, gallery: string[]): ProductInput {
  const rows = (items: Row[]) =>
    items
      .filter((row) => row.code.trim() && row.labelAr.trim())
      .map((row) => ({
        code: row.code.trim(),
        labelAr: row.labelAr.trim(),
        price: Number(row.price || 0),
        ...(row.hex.trim() ? { hex: row.hex.trim() } : {}),
      }));

  const specObject = Object.fromEntries(
    draft.specs
      .filter((row) => row.key.trim())
      .map((row) => [row.key.trim(), row.value]),
  );

  return {
    slug: draft.slug.trim(),
    categorySlug: draft.categorySlug,
    nameAr: draft.nameAr.trim(),
    nameEn: draft.nameEn.trim(),
    summaryAr: draft.summaryAr.trim(),
    descriptionAr: draft.descriptionAr.trim(),
    fulfillment: draft.fulfillment,
    basePrice: Number(draft.basePrice),
    compareAt: draft.compareAt.trim() ? Number(draft.compareAt) : null,
    badge: draft.badge.trim() || null,
    image: draft.image.trim() || null,
    leadDays: Number(draft.leadDays),
    stock: draft.fulfillment === "pod" ? null : Number(draft.stock),
    featured: draft.featured,
    brandId: draft.brandId || null,
    options: {
      printMode: draft.options.printMode,
      textMax: Number(draft.options.textMax),
      fonts: draft.options.fonts
        .filter((font) => font.code.trim() && font.labelAr.trim())
        .map((font) => ({ code: font.code.trim(), labelAr: font.labelAr.trim() })),
      sizes: rows(draft.options.sizes),
      colors: rows(draft.options.colors),
      extras: rows(draft.options.extras),
    },
    specs: withGallery(specObject, gallery),
    visual: draft.visual,
  };
}

export function ProductEditor({
  open,
  product,
  categories,
  brands,
  onClose,
  onSaved,
}: {
  open: boolean;
  product: AdminProduct | null;
  categories: { value: string; label: string }[];
  brands: { value: string; label: string }[];
  onClose: () => void;
  onSaved: (product: AdminProduct, isNew: boolean) => void;
}) {
  const { token, expire } = useAdmin();
  const [tab, setTab] = useState<Tab>("basic");
  const [draft, setDraft] = useState<Draft>(() => draftFromProduct(product, categories));
  const [gallery, setGallery] = useState<string[]>(() => readGallery(product?.specs || {}));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);

  // Rebuild the form whenever a different product is opened.
  const signature = `${open ? "o" : "c"}:${product?.id || "new"}:${categories.length}`;
  const [lastSignature, setLastSignature] = useState(signature);
  if (signature !== lastSignature) {
    setLastSignature(signature);
    setDraft(draftFromProduct(product, categories));
    setGallery(readGallery(product?.specs || {}));
    setErrors({});
    setError(null);
    setTab("basic");
  }

  const initial = useMemo(
    () => JSON.stringify({ draft: draftFromProduct(product, categories), gallery: readGallery(product?.specs || {}) }),
    [product, categories],
  );
  const dirty = JSON.stringify({ draft, gallery }) !== initial;

  function patch(next: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...next }));
  }

  function requestClose() {
    if (saving) return;
    if (dirty) setConfirmClose(true);
    else onClose();
  }

  async function submit() {
    if (!token) return;
    const nextErrors = validate(draft);
    setErrors(nextErrors);
    setError(null);
    if (Object.keys(nextErrors).length) {
      const hasBasic = Object.keys(nextErrors).some(
        (key) => !key.startsWith("sizes.") && !key.startsWith("colors.") && !key.startsWith("extras.") && !key.startsWith("fonts.") && key !== "textMax",
      );
      setTab(hasBasic ? "basic" : "options");
      return;
    }
    setSaving(true);
    try {
      const payload = buildPayload(draft, gallery);
      const saved = product
        ? await patchAdminProduct(token, product.id, {
            categorySlug: payload.categorySlug,
            nameAr: payload.nameAr,
            nameEn: payload.nameEn,
            summaryAr: payload.summaryAr,
            descriptionAr: payload.descriptionAr,
            fulfillment: payload.fulfillment,
            basePrice: payload.basePrice,
            compareAt: payload.compareAt,
            badge: payload.badge,
            image: payload.image,
            leadDays: payload.leadDays,
            stock: payload.stock,
            featured: payload.featured,
            options: payload.options,
            specs: payload.specs,
            visual: payload.visual,
          })
        : await createAdminProduct(token, payload);
      onSaved(saved, !product);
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

  const footer = (
    <div className="flex flex-wrap items-center justify-between gap-3 w-full">
      <span className="text-xs text-muted">
        {product ? `تعديل: ${product.nameAr}` : "منتج جديد"}
        {dirty ? <span className="text-pink-deep font-bold"> · تغييرات غير محفوظة</span> : null}
      </span>
      <div className="flex gap-2">
        <button type="button" onClick={requestClose} disabled={saving} className="btn btn-outline btn-sm">
          إلغاء
        </button>
        <button type="button" onClick={() => void submit()} disabled={saving} className="btn btn-violet btn-sm">
          {saving ? (
            <>
              <Loader2 size={16} className="animate-spin" aria-hidden="true" /> بنحفظ…
            </>
          ) : product ? (
            "حفظ التعديلات"
          ) : (
            "إنشاء المنتج"
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <Modal
        open={open}
        size="xl"
        busy={saving || confirmClose}
        onClose={requestClose}
        title={product ? "تعديل المنتج" : "إضافة منتج جديد"}
        description="كل الحقول بتتحفظ على الـAPI. المطلوب عليه نجمة."
        footer={footer}
      >
        <div className="admin-modal-tabs" role="tablist" aria-label="أقسام محرر المنتج">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`admin-modal-tab ${tab === item.id ? "is-active" : ""}`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {error ? (
          <div className="mb-4">
            <StatusNote tone="warn">{error}</StatusNote>
          </div>
        ) : null}

        {tab === "basic" ? (
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="الرابط (slug)" required hint="بيستخدم في عنوان صفحة المنتج، ومينفعش يتكرر." ltr error={errors.slug}>
                {(id) => (
                  <TextInput
                    id={id}
                    value={draft.slug}
                    onChange={(slug) => patch({ slug })}
                    placeholder="photo-canvas"
                    dir="ltr"
                    disabled={Boolean(product)}
                    invalid={Boolean(errors.slug)}
                  />
                )}
              </Field>
              <Field label="القسم" required error={errors.categorySlug}>
                {(id) => (
                  <SelectInput
                    id={id}
                    value={draft.categorySlug}
                    onChange={(categorySlug) => patch({ categorySlug })}
                    options={categories}
                  />
                )}
              </Field>
              <Field label="البراند" hint="اختياري — يربط المنتج بصفحة براند المتجر.">
                {(id) => (
                  <SelectInput
                    id={id}
                    value={draft.brandId}
                    onChange={(brandId) => patch({ brandId })}
                    options={[{ value: "", label: "بدون براند" }, ...brands]}
                  />
                )}
              </Field>
              <Field label="الاسم العربي" required error={errors.nameAr}>
                {(id) => (
                  <TextInput id={id} value={draft.nameAr} onChange={(nameAr) => patch({ nameAr })} invalid={Boolean(errors.nameAr)} />
                )}
              </Field>
              <Field label="الاسم الإنجليزي" required error={errors.nameEn}>
                {(id) => (
                  <TextInput id={id} value={draft.nameEn} onChange={(nameEn) => patch({ nameEn })} dir="ltr" invalid={Boolean(errors.nameEn)} />
                )}
              </Field>
            </div>

            <Field label="الوصف المختصر" required error={errors.summaryAr}>
              {(id) => (
                <TextInput id={id} value={draft.summaryAr} onChange={(summaryAr) => patch({ summaryAr })} maxLength={180} invalid={Boolean(errors.summaryAr)} />
              )}
            </Field>

            <Field label="الوصف الكامل" required error={errors.descriptionAr}>
              {(id) => (
                <TextArea id={id} value={draft.descriptionAr} onChange={(descriptionAr) => patch({ descriptionAr })} rows={4} maxLength={1200} invalid={Boolean(errors.descriptionAr)} />
              )}
            </Field>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="نوع التنفيذ" required>
                {(id) => (
                  <SelectInput
                    id={id}
                    value={draft.fulfillment}
                    onChange={(value) => patch({ fulfillment: value as Draft["fulfillment"] })}
                    options={FULFILLMENTS}
                  />
                )}
              </Field>
              <Field label="السعر (ج.م)" required error={errors.basePrice}>
                {(id) => (
                  <TextInput id={id} value={draft.basePrice} onChange={(basePrice) => patch({ basePrice })} dir="ltr" invalid={Boolean(errors.basePrice)} />
                )}
              </Field>
              <Field label="سعر قبل الخصم" error={errors.compareAt} hint="اختياري — يظهر مشطوب لو أكبر من السعر.">
                {(id) => (
                  <TextInput id={id} value={draft.compareAt} onChange={(compareAt) => patch({ compareAt })} dir="ltr" invalid={Boolean(errors.compareAt)} />
                )}
              </Field>
              <Field label="مدة التنفيذ (أيام)" required error={errors.leadDays}>
                {(id) => (
                  <TextInput id={id} value={draft.leadDays} onChange={(leadDays) => patch({ leadDays })} dir="ltr" invalid={Boolean(errors.leadDays)} />
                )}
              </Field>
              <Field label="المخزون" error={errors.stock} hint={draft.fulfillment === "pod" ? "منتجات POD من غير مخزون." : undefined}>
                {(id) => (
                  <TextInput
                    id={id}
                    value={draft.stock}
                    onChange={(stock) => patch({ stock })}
                    dir="ltr"
                    disabled={draft.fulfillment === "pod"}
                    placeholder={draft.fulfillment === "pod" ? "حسب الطلب" : ""}
                    invalid={Boolean(errors.stock)}
                  />
                )}
              </Field>
              <Field label="شارة المنتج" hint="اختياري — مثل «الأكثر مبيعًا».">
                {(id) => <TextInput id={id} value={draft.badge} onChange={(badge) => patch({ badge })} maxLength={40} />}
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Toggle
                checked={draft.featured}
                onChange={(featured) => patch({ featured })}
                label="منتج مميز"
                hint="يظهر في قسم المختارات على الصفحة الرئيسية."
              />
              <div className="grid grid-cols-2 gap-3">
                <Field label="شكل الرسم البرمجي">
                  {(id) => (
                    <SelectInput
                      id={id}
                      value={draft.visual.mark}
                      onChange={(mark) => patch({ visual: { ...draft.visual, mark: mark as VisualMark } })}
                      options={MARKS}
                    />
                  )}
                </Field>
                <Field label="لون التمييز">
                  {(id) => (
                    <SelectInput
                      id={id}
                      value={draft.visual.accent}
                      onChange={(accent) => patch({ visual: { ...draft.visual, accent: accent as VisualAccent } })}
                      options={ACCENTS}
                    />
                  )}
                </Field>
              </div>
            </div>
          </div>
        ) : null}

        {tab === "options" ? (
          <div className="grid gap-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="طريقة التخصيص">
                {(id) => (
                  <SelectInput
                    id={id}
                    value={draft.options.printMode}
                    onChange={(printMode) => patch({ options: { ...draft.options, printMode: printMode as Draft["options"]["printMode"] } })}
                    options={PRINT_MODES}
                  />
                )}
              </Field>
              <Field label="أقصى طول للنص" error={errors.textMax} hint="بالحروف — صفر يعني بدون نص.">
                {(id) => (
                  <TextInput
                    id={id}
                    value={draft.options.textMax}
                    onChange={(textMax) => patch({ options: { ...draft.options, textMax } })}
                    dir="ltr"
                    invalid={Boolean(errors.textMax)}
                  />
                )}
              </Field>
            </div>

            <RowGroup
              title="المقاسات"
              required
              hint="مقاس واحد على الأقل. السعر الإضافي بيُضاف على سعر المنتج."
              rows={draft.options.sizes}
              error={errors.sizes}
              onChange={(sizes) => patch({ options: { ...draft.options, sizes } })}
              errors={errors}
              group="sizes"
              showPrice
            />

            <RowGroup
              title="الألوان"
              hint="اختياري. اللون بصيغة #RRGGBB."
              rows={draft.options.colors}
              onChange={(colors) => patch({ options: { ...draft.options, colors } })}
              errors={errors}
              group="colors"
              showPrice
              showHex
            />

            <RowGroup
              title="إضافات اختيارية"
              hint="اختياري — مثل تغليف هدية."
              rows={draft.options.extras}
              onChange={(extras) => patch({ options: { ...draft.options, extras } })}
              errors={errors}
              group="extras"
              showPrice
            />

            <div>
              <p className="text-xs font-bold text-muted mb-2">الخطوط المتاحة للنص</p>
              <div className="grid gap-2">
                {draft.options.fonts.map((font, index) => (
                  <div key={index} className="admin-row">
                    <TextInput
                      value={font.code}
                      onChange={(code) =>
                        patch({
                          options: {
                            ...draft.options,
                            fonts: draft.options.fonts.map((item, itemIndex) => (itemIndex === index ? { ...item, code } : item)),
                          },
                        })
                      }
                      placeholder="amiri"
                      dir="ltr"
                    />
                    <TextInput
                      value={font.labelAr}
                      onChange={(labelAr) =>
                        patch({
                          options: {
                            ...draft.options,
                            fonts: draft.options.fonts.map((item, itemIndex) => (itemIndex === index ? { ...item, labelAr } : item)),
                          },
                        })
                      }
                      placeholder="أميري"
                    />
                    <button
                      type="button"
                      className="admin-row-remove"
                      aria-label="شيل الخط"
                      onClick={() =>
                        patch({ options: { ...draft.options, fonts: draft.options.fonts.filter((_, itemIndex) => itemIndex !== index) } })
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn-outline btn-sm self-start"
                  onClick={() => patch({ options: { ...draft.options, fonts: [...draft.options.fonts, { code: "", labelAr: "" }] } })}
                >
                  <Plus size={15} aria-hidden="true" /> ضيف خط
                </button>
                {errors.fonts ? <p className="text-[12px] text-pink-deep">{errors.fonts}</p> : null}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "specs" ? (
          <div className="grid gap-3">
            <p className="text-sm text-muted leading-relaxed">
              مواصفات بتظهر للعميل في صفحة المنتج. مثال: الخامة، المقاس، زمن التنفيذ.
            </p>
            {draft.specs.map((row, index) => (
              <div key={index} className="admin-row">
                <TextInput
                  value={row.key}
                  onChange={(key) => patch({ specs: draft.specs.map((item, itemIndex) => (itemIndex === index ? { ...item, key } : item)) })}
                  placeholder="الخامة"
                />
                <TextInput
                  value={row.value}
                  onChange={(value) => patch({ specs: draft.specs.map((item, itemIndex) => (itemIndex === index ? { ...item, value } : item)) })}
                  placeholder="قطن 100%"
                />
                <button
                  type="button"
                  className="admin-row-remove"
                  aria-label="شيل المواصفة"
                  onClick={() => patch({ specs: draft.specs.filter((_, itemIndex) => itemIndex !== index) })}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn btn-outline btn-sm self-start"
              onClick={() => patch({ specs: [...draft.specs, { key: "", value: "" }] })}
            >
              <Plus size={15} aria-hidden="true" /> ضيف مواصفة
            </button>
            {errors.specs ? (
              <p className="text-[12px] text-pink-deep flex items-center gap-1">
                <AlertTriangle size={13} aria-hidden="true" /> {errors.specs}
              </p>
            ) : null}
          </div>
        ) : null}

        {tab === "images" ? (
          <ProductGallery
            image={draft.image}
            gallery={gallery}
            onImageChange={(image) => patch({ image })}
            onGalleryChange={setGallery}
          />
        ) : null}

        {tab === "mockups" ? (
          <ProductMockupsTab token={token || ""} product={product} expire={expire} />
        ) : null}
      </Modal>

      <ConfirmDialog
        open={confirmClose}
        title="فيه تغييرات مش محفوظة"
        body="لو قفلت دلوقتي التغييرات هتضيع."
        confirmLabel="اقفل بدون حفظ"
        onCancel={() => setConfirmClose(false)}
        onConfirm={() => {
          setConfirmClose(false);
          onClose();
        }}
      />
    </>
  );
}

function RowGroup({
  title,
  hint,
  required,
  rows,
  error,
  onChange,
  errors,
  group,
  showPrice,
  showHex,
}: {
  title: string;
  hint?: string;
  required?: boolean;
  rows: Row[];
  error?: string;
  onChange: (rows: Row[]) => void;
  errors: Record<string, string>;
  group: "sizes" | "colors" | "extras";
  showPrice?: boolean;
  showHex?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-2">
        <p className="text-xs font-bold text-muted">
          {title} {required ? <span className="text-pink-deep">*</span> : null}
        </p>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => onChange([...rows, emptyRow()])}
        >
          <Plus size={15} aria-hidden="true" /> ضيف
        </button>
      </div>
      {hint ? <p className="text-[12px] text-muted mb-2">{hint}</p> : null}
      {error ? <p className="text-[12px] text-pink-deep mb-2">{error}</p> : null}
      <div className="grid gap-2">
        {rows.map((row, index) => (
          <div key={index} className="admin-row">
            <TextInput
              value={row.code}
              onChange={(code) => onChange(rows.map((item, itemIndex) => (itemIndex === index ? { ...item, code } : item)))}
              placeholder="code"
              dir="ltr"
              invalid={Boolean(errors[`${group}.${index}.code`])}
            />
            <TextInput
              value={row.labelAr}
              onChange={(labelAr) => onChange(rows.map((item, itemIndex) => (itemIndex === index ? { ...item, labelAr } : item)))}
              placeholder="الاسم العربي"
              invalid={Boolean(errors[`${group}.${index}.label`])}
            />
            {showPrice ? (
              <TextInput
                value={row.price}
                onChange={(price) => onChange(rows.map((item, itemIndex) => (itemIndex === index ? { ...item, price } : item)))}
                placeholder="0"
                dir="ltr"
                invalid={Boolean(errors[`${group}.${index}.price`])}
              />
            ) : null}
            {showHex ? (
              <TextInput
                value={row.hex}
                onChange={(hex) => onChange(rows.map((item, itemIndex) => (itemIndex === index ? { ...item, hex } : item)))}
                placeholder="#RRGGBB"
                dir="ltr"
                invalid={Boolean(errors[`${group}.${index}.hex`])}
              />
            ) : null}
            <button
              type="button"
              className="admin-row-remove"
              aria-label={`شيل ${title}`}
              onClick={() => onChange(rows.filter((_, itemIndex) => itemIndex !== index))}
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
        {!rows.length ? <p className="text-sm text-muted border border-dashed border-line p-4 text-center">مفيش صفوف.</p> : null}
      </div>
    </div>
  );
}

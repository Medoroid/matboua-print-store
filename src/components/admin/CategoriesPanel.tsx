"use client";
import { useEffect, useState } from "react";
import { AlertTriangle, Pencil, Plus, Trash2 } from "lucide-react";
import { ApiError, errorMessage } from "@/lib/api";
import {
  adminCategories,
  createAdminCategory,
  deleteAdminCategory,
  isEndpointMissing,
  isSessionError,
  patchAdminCategory,
  type AdminCategory,
  type CategoryInput,
} from "@/lib/admin";
import { useAdmin } from "./AdminProvider";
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
  TextArea,
  TextInput,
  Toggle,
} from "./ui";

const KINDS = [
  { value: "pod", label: "حسب الطلب (POD)" },
  { value: "mixed", label: "مختلط" },
  { value: "stock", label: "جاهز" },
];

function emptyDraft(): CategoryInput {
  return { slug: "", nameAr: "", nameEn: "", blurbAr: "", printGuideAr: "", kind: "pod", sort: 100, active: true };
}

function draftFrom(category: AdminCategory): CategoryInput {
  return {
    slug: category.slug,
    nameAr: category.nameAr,
    nameEn: category.nameEn,
    blurbAr: category.blurbAr,
    printGuideAr: category.printGuideAr,
    kind: category.kind,
    sort: category.sort,
    active: category.active,
  };
}

export function CategoriesPanel() {
  const { token, revision, expire } = useAdmin();
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [draft, setDraft] = useState<CategoryInput>(emptyDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    void (async () => {
      try {
        const next = await adminCategories(token);
        if (!cancelled) {
          setCategories(next);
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

  function openCreate() {
    setEditing(null);
    setDraft(emptyDraft());
    setErrors({});
    setEditorOpen(true);
  }

  function openEdit(category: AdminCategory) {
    setEditing(category);
    setDraft(draftFrom(category));
    setErrors({});
    setEditorOpen(true);
  }

  async function save() {
    if (!token) return;
    const nextErrors: Record<string, string> = {};
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.slug.trim())) nextErrors.slug = "الرابط بحروف إنجليزي صغيرة وأرقام وشرطة.";
    if (draft.nameAr.trim().length < 2) nextErrors.nameAr = "الاسم العربي مطلوب.";
    if (draft.nameEn.trim().length < 2) nextErrors.nameEn = "الاسم الإنجليزي مطلوب.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSaving(true);
    setError(null);
    try {
      const body: CategoryInput = {
        ...draft,
        slug: draft.slug.trim(),
        nameAr: draft.nameAr.trim(),
        nameEn: draft.nameEn.trim(),
        blurbAr: draft.blurbAr.trim(),
        printGuideAr: draft.printGuideAr.trim(),
        sort: Number(draft.sort) || 0,
      };
      if (editing) {
        const updated = await patchAdminCategory(token, editing.id, body);
        setCategories((current) => current.map((item) => (item.id === updated.id ? updated : item)));
        setNotice(`تم حفظ ${updated.nameAr}`);
      } else {
        const created = await createAdminCategory(token, body);
        setCategories((current) => [...current, created].sort((a, b) => a.sort - b.sort));
        setNotice(`تم إنشاء ${created.nameAr}`);
      }
      setEditorOpen(false);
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

  async function confirmDelete() {
    if (!token || !deleteTarget) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteAdminCategory(token, deleteTarget.id);
      setCategories((current) => current.filter((item) => item.id !== deleteTarget.id));
      setNotice(`تم حذف ${deleteTarget.nameAr}`);
      setDeleteTarget(null);
    } catch (cause) {
      if (isSessionError(cause)) {
        expire();
        return;
      }
      if (cause instanceof ApiError && cause.status === 409) {
        setError(`مينفعش نحذف ${deleteTarget.nameAr}: فيه منتجات مرتبطة بيه. انقلها لقسم تاني الأول.`);
      } else {
        setError(errorMessage(cause));
      }
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  if (pending) {
    return (
      <div>
        <PageHeader title="الأقسام" description="تنظيم منتجات المتجر في أقسام." />
        <PendingApiCard
          title="إدارة الأقسام"
          body="شاشة الأقسام جاهزة، لكن مسارات الـAPI لسه مش منشورة. المنتجات شغالة بالفلتر الحالي من بيانات الكتالوج."
          endpoints={[
            "GET /api/admin/categories",
            "POST /api/admin/categories",
            "PATCH /api/admin/categories/:id",
            "DELETE /api/admin/categories/:id",
          ]}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="الأقسام"
        description="تنظيم منتجات المتجر في أقسام ظاهرة أو مخفية."
        actions={
          <button type="button" onClick={openCreate} className="btn btn-violet btn-sm">
            <Plus size={16} aria-hidden="true" /> إضافة قسم
          </button>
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

      <div className="overflow-x-auto border border-line bg-white">
        <table className="admin-table w-full text-sm min-w-[720px]">
          <thead>
            <tr>
              <th>القسم</th>
              <th>الرابط</th>
              <th>النوع</th>
              <th>المنتجات</th>
              <th>الحالة</th>
              <th aria-label="إجراءات" className="text-end">
                إجراء
              </th>
            </tr>
          </thead>
          {loading ? (
            <TableSkeleton rows={6} columns={6} />
          ) : (
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td>
                    <span className="block font-semibold">{category.nameAr}</span>
                    <span className="block text-xs text-muted truncate max-w-[240px]">{category.blurbAr}</span>
                  </td>
                  <td className="text-xs text-muted" dir="ltr">
                    {category.slug}
                  </td>
                  <td className="text-xs">{KINDS.find((kind) => kind.value === category.kind)?.label || category.kind}</td>
                  <td className="tabular">{category.productCount}</td>
                  <td>
                    <span className={`admin-chip ${category.active ? "admin-chip-delivered" : "admin-chip-cancelled"}`}>
                      {category.active ? "ظاهر" : "مخفي"}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(category)}
                        className="admin-icon-action"
                        aria-label={`تعديل ${category.nameAr}`}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(category)}
                        className="admin-icon-action danger"
                        aria-label={`حذف ${category.nameAr}`}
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
        {!loading && !categories.length ? (
          <EmptyState
            title="مفيش أقسام"
            body="ضيف أول قسم عشان تنظّم المنتجات."
            action={
              <button type="button" onClick={openCreate} className="btn btn-violet">
                <Plus size={16} aria-hidden="true" /> إضافة قسم
              </button>
            }
          />
        ) : null}
      </div>

      <Modal
        open={editorOpen}
        size="lg"
        busy={saving}
        onClose={() => setEditorOpen(false)}
        title={editing ? "تعديل قسم" : "إضافة قسم"}
        footer={
          <div className="flex justify-end gap-2 w-full">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditorOpen(false)} disabled={saving}>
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
            <Field label="الرابط (slug)" required error={errors.slug} ltr>
              {(id) => (
                <TextInput id={id} value={draft.slug} onChange={(slug) => setDraft({ ...draft, slug })} dir="ltr" placeholder="photo-canvas" invalid={Boolean(errors.slug)} />
              )}
            </Field>
            <Field label="النوع" required>
              {(id) => (
                <SelectInput id={id} value={draft.kind} onChange={(kind) => setDraft({ ...draft, kind: kind as CategoryInput["kind"] })} options={KINDS} />
              )}
            </Field>
            <Field label="الاسم العربي" required error={errors.nameAr}>
              {(id) => <TextInput id={id} value={draft.nameAr} onChange={(nameAr) => setDraft({ ...draft, nameAr })} invalid={Boolean(errors.nameAr)} />}
            </Field>
            <Field label="الاسم الإنجليزي" required error={errors.nameEn}>
              {(id) => <TextInput id={id} value={draft.nameEn} onChange={(nameEn) => setDraft({ ...draft, nameEn })} dir="ltr" invalid={Boolean(errors.nameEn)} />}
            </Field>
          </div>
          <Field label="وصف مختصر">
            {(id) => <TextArea id={id} value={draft.blurbAr} onChange={(blurbAr) => setDraft({ ...draft, blurbAr })} rows={2} />}
          </Field>
          <Field label="دليل الطباعة" hint="نصيحة تظهر للعميل عن الخامة أو منطقة الطباعة.">
            {(id) => <TextArea id={id} value={draft.printGuideAr} onChange={(printGuideAr) => setDraft({ ...draft, printGuideAr })} rows={2} />}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="الترتيب" hint="الأصغر يظهر الأول.">
              {(id) => (
                <TextInput id={id} value={String(draft.sort)} onChange={(sort) => setDraft({ ...draft, sort: Number(sort) || 0 })} dir="ltr" />
              )}
            </Field>
            <Toggle checked={draft.active} onChange={(active) => setDraft({ ...draft, active })} label="ظاهر في المتجر" hint="إخفاؤه يمنع ظهوره للعميل." />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`تحذف قسم ${deleteTarget?.nameAr}؟`}
        body="الحذف بيتم لو مفيش منتجات مرتبطة. لو فيه منتجات، هيتم الرفض وتنقلها لقسم تاني الأول."
        confirmLabel="حذف القسم"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}

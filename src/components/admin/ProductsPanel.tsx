"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArchiveRestore,
  Copy,
  Eye,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { ApiError, assetUrl, errorMessage } from "@/lib/api";
import {
  adminCategories,
  adminProducts,
  adminStoreBrands,
  archiveAdminProduct,
  createAdminProduct,
  deleteAdminProduct,
  isEndpointMissing,
  isSessionError,
  patchAdminProduct,
  restoreAdminProduct,
  type AdminCategory,
  type AdminProduct,
  type ProductInput,
  type VisualAccent,
  type VisualMark,
} from "@/lib/admin";
import { ProductVisual } from "../Visuals";
import { useAdmin } from "./AdminProvider";
import { money } from "./labels";
import { ProductEditor } from "./ProductEditor";
import {
  ConfirmDialog,
  EmptyState,
  PageHeader,
  SelectInput,
  StatusNote,
  TableSkeleton,
  Toggle,
} from "./ui";

const PAGE_SIZE = 10;

type SortKey = "default" | "name" | "price-asc" | "price-desc" | "stock";

export function ProductsPanel() {
  const { token, revision, expire } = useAdmin();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [brands, setBrands] = useState<{ value: string; label: string }[]>([]);
  const [categoriesPending, setCategoriesPending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [fulfillmentFilter, setFulfillmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("default");
  const [page, setPage] = useState(1);
  const [onlyFeatured, setOnlyFeatured] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [duplicating, setDuplicating] = useState<string | null>(null);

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
        const next = await adminProducts(token);
        if (!cancelled) {
          setProducts(next);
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

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    void (async () => {
      try {
        const next = await adminCategories(token);
        if (!cancelled) {
          setCategories(next);
          setCategoriesPending(false);
        }
      } catch (cause) {
        if (isSessionError(cause)) {
          expire();
          return;
        }
        if (!cancelled && isEndpointMissing(cause)) setCategoriesPending(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, revision, expire]);

  // Store brands feed the product editor's brandId select (contract field).
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    void (async () => {
      try {
        const next = await adminStoreBrands(token);
        if (!cancelled) {
          setBrands(next.map((brand) => ({ value: brand.id, label: brand.nameAr })));
        }
      } catch (cause) {
        if (isSessionError(cause)) expire();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, revision, expire]);

  const categoryOptions = useMemo(() => {
    if (categories.length) {
      return categories.map((item) => ({ value: item.slug, label: `${item.nameAr}${item.active ? "" : " (مخفي)"}` }));
    }
    const map = new Map<string, string>();
    for (const product of products) map.set(product.category.slug, product.category.nameAr);
    return Array.from(map, ([value, label]) => ({ value, label }));
  }, [categories, products]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    let list = products.filter((product) => {
      if (categoryFilter && product.category.slug !== categoryFilter) return false;
      if (fulfillmentFilter && product.fulfillment !== fulfillmentFilter) return false;
      if (statusFilter === "active" && !product.active) return false;
      if (statusFilter === "hidden" && product.active) return false;
      if (statusFilter === "soldout" && product.inStock) return false;
      if (statusFilter === "archived" && !product.archivedAt) return false;
      if (onlyFeatured && !product.featured) return false;
      if (!needle) return true;
      return (
        product.nameAr.toLowerCase().includes(needle) ||
        product.nameEn.toLowerCase().includes(needle) ||
        product.slug.toLowerCase().includes(needle)
      );
    });

    list = [...list].sort((a, b) => {
      switch (sortKey) {
        case "name":
          return a.nameAr.localeCompare(b.nameAr, "ar");
        case "price-asc":
          return a.basePrice - b.basePrice;
        case "price-desc":
          return b.basePrice - a.basePrice;
        case "stock":
          return (a.stock ?? Number.MAX_SAFE_INTEGER) - (b.stock ?? Number.MAX_SAFE_INTEGER);
        default:
          return (a.sort ?? 0) - (b.sort ?? 0);
      }
    });
    return list;
  }, [products, search, categoryFilter, fulfillmentFilter, statusFilter, onlyFeatured, sortKey]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function resetFilters() {
    setSearch("");
    setCategoryFilter("");
    setFulfillmentFilter("");
    setStatusFilter("");
    setSortKey("default");
    setOnlyFeatured(false);
    setPage(1);
  }

  function openCreate() {
    setEditing(null);
    setEditorOpen(true);
  }

  function openEdit(product: AdminProduct) {
    setEditing(product);
    setEditorOpen(true);
  }

  function handleSaved(saved: AdminProduct, isNew: boolean) {
    setProducts((current) => (isNew ? [saved, ...current] : current.map((item) => (item.id === saved.id ? saved : item))));
    setEditorOpen(false);
    setEditing(null);
    setNotice(isNew ? `تم إنشاء ${saved.nameAr}` : `تم حفظ ${saved.nameAr}`);
  }

  async function toggleActive(product: AdminProduct) {
    if (!token) return;
    setError(null);
    setNotice(null);
    try {
      const updated = await patchAdminProduct(token, product.id, { active: !product.active });
      setProducts((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setNotice(updated.active ? `تم تفعيل ${updated.nameAr}` : `تم إخفاء ${updated.nameAr}`);
    } catch (cause) {
      fail(cause);
    }
  }

  async function archiveProduct(product: AdminProduct) {
    if (!token) return;
    setError(null);
    setNotice(null);
    try {
      const updated = await archiveAdminProduct(token, product.id);
      setProducts((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setNotice(`تم أرشفة ${updated.nameAr} مع الحفاظ على سجل الطلبات`);
    } catch (cause) {
      fail(cause);
    }
  }

  async function restoreProduct(product: AdminProduct) {
    if (!token) return;
    setError(null);
    setNotice(null);
    try {
      const updated = await restoreAdminProduct(token, product.id);
      setProducts((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setNotice(`تم إرجاع ${updated.nameAr} للمتجر`);
    } catch (cause) {
      fail(cause);
    }
  }

  async function duplicate(product: AdminProduct) {
    if (!token) return;
    setError(null);
    setNotice(null);
    setDuplicating(product.id);
    try {
      const slugs = new Set(products.map((item) => item.slug));
      const root = `${product.slug}-copy`;
      let slug = root;
      let counter = 2;
      while (slugs.has(slug)) {
        slug = `${root}-${counter}`;
        counter += 1;
      }
      const created = await createAdminProduct(token, {
        ...toInput(product),
        slug,
        nameAr: `${product.nameAr} (نسخة)`,
        nameEn: `${product.nameEn} Copy`,
        featured: false,
      });
      setProducts((current) => [created, ...current]);
      setNotice(`تم إنشاء نسخة: ${created.nameAr}`);
      openEdit(created);
    } catch (cause) {
      fail(cause);
    } finally {
      setDuplicating(null);
    }
  }

  async function confirmDelete() {
    if (!token || !deleteTarget) return;
    setDeleting(true);
    setError(null);
    setNotice(null);
    try {
      const result = await deleteAdminProduct(token, deleteTarget.id);
      setProducts((current) => current.filter((item) => item.id !== deleteTarget.id));
      setNotice(
        result?.archived
          ? `تمت أرشفة ${deleteTarget.nameAr} (فيه طلبات قديمة، فاتحفظ سجله)`
          : `تم حذف ${deleteTarget.nameAr}`,
      );
      setDeleteTarget(null);
    } catch (cause) {
      if (isSessionError(cause)) {
        expire();
        return;
      }
      if (cause instanceof ApiError && cause.status === 409) {
        const orders = (cause as ApiError & { fields?: Record<string, string> }).message;
        setError(`مينفعش نحذف ${deleteTarget.nameAr} دلوقتي: ${orders}`);
        setDeleteTarget(null);
        return;
      }
      if (isEndpointMissing(cause)) {
        // The delete route is not deployed yet: archive (hide) is the safe move.
        try {
          const archived = await patchAdminProduct(token, deleteTarget.id, { active: false });
          setProducts((current) => current.map((item) => (item.id === archived.id ? archived : item)));
          setNotice(`الحذف المباشر مش منشور بعد — تم أرشفة ${archived.nameAr} وإخفاؤه من المتجر.`);
        } catch (archiveCause) {
          fail(archiveCause);
        }
        setDeleteTarget(null);
        return;
      }
      fail(cause);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="المنتجات"
        description="إضافة وتعديل وأرشفة كل منتجات المتجر."
        actions={
          <button type="button" onClick={openCreate} className="btn btn-violet btn-sm">
            <Plus size={16} aria-hidden="true" /> إضافة منتج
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
      {categoriesPending ? (
        <div className="mb-4">
          <StatusNote tone="info">
            إدارة الأقسام هتشتغل لما مسارات <code dir="ltr">/api/admin/categories</code> تُنشر. الفلتر شغال من بيانات
            المنتجات حاليًا.
          </StatusNote>
        </div>
      ) : null}

      <div className="admin-toolbar">
        <div className="relative min-w-[200px] flex-1">
          <Search size={16} className="absolute inset-y-0 start-3 my-auto text-muted pointer-events-none" aria-hidden="true" />
          <input
            className="field ps-9"
            type="search"
            placeholder="ابحث بالاسم أو الرابط…"
            aria-label="بحث في المنتجات"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="admin-toolbar-select">
          <SelectInput
            value={categoryFilter}
            onChange={(value) => {
              setCategoryFilter(value);
              setPage(1);
            }}
            options={[{ value: "", label: "كل الأقسام" }, ...categoryOptions]}
          />
        </div>
        <div className="admin-toolbar-select">
          <SelectInput
            value={fulfillmentFilter}
            onChange={(value) => {
              setFulfillmentFilter(value);
              setPage(1);
            }}
            options={[
              { value: "", label: "كل الأنواع" },
              { value: "pod", label: "حسب الطلب" },
              { value: "stock", label: "جاهز" },
            ]}
          />
        </div>
        <div className="admin-toolbar-select">
          <SelectInput
            value={statusFilter}
            onChange={(value) => {
              setStatusFilter(value);
              setPage(1);
            }}
            options={[
              { value: "", label: "كل الحالات" },
              { value: "active", label: "ظاهر" },
              { value: "hidden", label: "مخفي" },
              { value: "soldout", label: "نفد المخزون" },
              { value: "archived", label: "مؤرشف" },
            ]}
          />
        </div>
        <div className="admin-toolbar-select">
          <SelectInput
            value={sortKey}
            onChange={(value) => setSortKey(value as SortKey)}
            options={[
              { value: "default", label: "ترتيب الكتالوج" },
              { value: "name", label: "الاسم" },
              { value: "price-asc", label: "السعر: الأقل" },
              { value: "price-desc", label: "السعر: الأعلى" },
              { value: "stock", label: "المخزون" },
            ]}
          />
        </div>
      </div>

      <div className="mb-4 max-w-xs">
        <Toggle checked={onlyFeatured} onChange={setOnlyFeatured} label="المميزة فقط" />
      </div>

      <div className="overflow-x-auto border border-line bg-white">
        <table className="admin-table w-full text-sm min-w-[900px]">
          <thead>
            <tr>
              <th>المنتج</th>
              <th>القسم</th>
              <th>النوع</th>
              <th>السعر</th>
              <th>المخزون</th>
              <th>الحالة</th>
              <th aria-label="إجراءات" className="text-end">
                إجراء
              </th>
            </tr>
          </thead>
          {loading ? (
            <TableSkeleton rows={8} columns={7} />
          ) : (
            <tbody>
              {pageItems.map((product) => {
                const soldOut = product.stock !== null && product.stock === 0;
                return (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-product-cell">
                        <div className="admin-product-thumb">
                          {product.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={assetUrl(product.image)} alt="" />
                          ) : (
                            <ProductVisual mark={product.visual.mark} accent={product.visual.accent} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="block font-semibold truncate">{product.nameAr}</span>
                          <span className="block text-xs text-muted truncate" dir="ltr">
                            {product.slug}
                          </span>
                          {product.featured ? <span className="admin-mini-flag">مميز</span> : null}
                          {product.archivedAt ? <span className="admin-mini-flag">مؤرشف</span> : null}
                        </div>
                      </div>
                    </td>
                    <td className="text-xs">{product.category.nameAr}</td>
                    <td className="text-xs">{product.fulfillment === "pod" ? "حسب الطلب" : "جاهز"}</td>
                    <td className="tabular whitespace-nowrap">{money(product.basePrice)}</td>
                    <td className="tabular">
                      {product.stock === null ? (
                        <span className="text-muted">—</span>
                      ) : (
                        <span className={soldOut ? "text-pink-deep font-bold" : ""}>{product.stock}</span>
                      )}
                    </td>
                    <td>
                      <span className={`admin-chip ${!product.active ? "admin-chip-cancelled" : soldOut ? "admin-chip-hold" : "admin-chip-delivered"}`}>
                        {!product.active ? "مخفي" : soldOut ? "نفد" : "ظاهر"}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/product/${product.slug}`}
                          target="_blank"
                          className="admin-icon-action"
                          aria-label={`معاينة ${product.nameAr}`}
                          title="معاينة"
                        >
                          <Eye size={16} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          className="admin-icon-action"
                          aria-label={`تعديل ${product.nameAr}`}
                          title="تعديل"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void duplicate(product)}
                          disabled={duplicating === product.id}
                          className="admin-icon-action"
                          aria-label={`نسخ ${product.nameAr}`}
                          title="نسخ"
                        >
                          <Copy size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void toggleActive(product)}
                          className="admin-icon-action"
                          aria-label={product.active ? `إخفاء ${product.nameAr}` : `تفعيل ${product.nameAr}`}
                          title={product.active ? "إخفاء" : "تفعيل"}
                        >
                          {product.active ? <Eye size={16} className="opacity-40" /> : <Eye size={16} />}
                        </button>
                        {product.archivedAt ? (
                          <button
                            type="button"
                            onClick={() => void restoreProduct(product)}
                            className="admin-icon-action"
                            aria-label={`إرجاع ${product.nameAr}`}
                            title="إرجاع للمتجر"
                          >
                            <RotateCcw size={16} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void archiveProduct(product)}
                            className="admin-icon-action"
                            aria-label={`أرشفة ${product.nameAr}`}
                            title="أرشفة"
                          >
                            <ArchiveRestore size={16} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          className="admin-icon-action danger"
                          aria-label={`حذف ${product.nameAr}`}
                          title="حذف"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          )}
        </table>

        {!loading && !filtered.length ? (
          <EmptyState
            title={products.length ? "مفيش منتجات مطابقة للفلتر" : "مفيش منتجات لسه"}
            body={
              products.length
                ? "جرّب تغيّر البحث أو الفلتر."
                : "ابدأ بإضافة أول منتج، وكل الحقول بتتحفظ على الـAPI."
            }
            action={
              products.length ? (
                <button type="button" onClick={resetFilters} className="btn btn-outline">
                  امسح الفلاتر
                </button>
              ) : (
                <button type="button" onClick={openCreate} className="btn btn-violet">
                  <Plus size={16} aria-hidden="true" /> إضافة منتج
                </button>
              )
            }
          />
        ) : null}
      </div>

      {!loading && filtered.length > PAGE_SIZE ? (
        <div className="admin-pager">
          <span className="text-xs text-muted">
            صفحة {safePage} من {totalPages} · {filtered.length} منتج
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={safePage <= 1}
              onClick={() => setPage(safePage - 1)}
            >
              السابق
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage(safePage + 1)}
            >
              التالي
            </button>
          </div>
        </div>
      ) : null}

      {editorOpen ? (
        <ProductEditor
          open={editorOpen}
          product={editing}
          categories={categoryOptions}
          brands={brands}
          onClose={() => {
            setEditorOpen(false);
            setEditing(null);
          }}
          onSaved={handleSaved}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`تحذف ${deleteTarget?.nameAr}؟`}
        body={`الحذف بيأرشف المنتج لو ليه طلبات قديمة، والمخزون والتاريخ بيفضلوا محفوظين. لو مفيش طلبات خالص بيتم الحذف النهائي.\n\nده إجراء مش سهل التراجع.`}
        confirmLabel="حذف المنتج"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}

/** Converts the admin product back into the POST/PATCH body. */
function toInput(product: AdminProduct): ProductInput {
  const rows = (items: { code: string; labelAr: string; price?: number; hex?: string }[]) =>
    items.map((item) => ({
      code: item.code,
      labelAr: item.labelAr,
      price: item.price ?? 0,
      ...(item.hex ? { hex: item.hex } : {}),
    }));

  return {
    slug: product.slug,
    categorySlug: product.category.slug,
    nameAr: product.nameAr,
    nameEn: product.nameEn,
    summaryAr: product.summaryAr,
    descriptionAr: product.descriptionAr,
    fulfillment: product.fulfillment,
    basePrice: product.basePrice,
    compareAt: product.compareAt,
    badge: product.badge,
    image: product.image ?? null,
    leadDays: product.leadDays,
    stock: product.stock,
    featured: product.featured,
    brandId: product.brandId ?? null,
    options: {
      printMode: product.options.printMode,
      textMax: product.options.textMax,
      fonts: product.options.fonts.map((font) => ({ code: font.code, labelAr: font.labelAr })),
      sizes: rows(product.options.sizes),
      colors: rows(product.options.colors),
      extras: rows(product.options.extras),
    },
    specs: product.specs,
    visual: {
      mark: product.visual.mark as VisualMark,
      accent: product.visual.accent as VisualAccent,
    },
  };
}

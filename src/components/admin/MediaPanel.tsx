"use client";
import { useEffect, useState } from "react";
import { AlertTriangle, HardDrive, ImageOff, RefreshCw, Trash2 } from "lucide-react";
import { ApiError, assetUrl, errorMessage } from "@/lib/api";
import {
  adminMedia,
  deleteAdminMedia,
  isEndpointMissing,
  isSessionError,
  type AdminMedia,
  type AdminMediaItem,
} from "@/lib/admin";
import { useAdmin } from "./AdminProvider";
import { ConfirmDialog, EmptyState, PageHeader, PendingApiCard, StatusNote, TableSkeleton } from "./ui";

const DRIVERS: Record<string, string> = {
  database: "قاعدة البيانات",
  local: "مجلد محلي",
  "vercel-blob": "Vercel Blob",
};

function readableSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} ميجا`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} كيلو`;
  return `${bytes} بايت`;
}

function readableDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function MediaPanel() {
  const { token, revision, expire } = useAdmin();
  const [data, setData] = useState<AdminMedia | null>(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminMediaItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    setLoading(true);
    void (async () => {
      try {
        const next = await adminMedia(token, 50);
        if (!cancelled) {
          setData(next);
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
  }, [token, revision, expire, nonce]);

  async function confirmDelete() {
    if (!token || !deleteTarget) return;
    setDeleting(true);
    setError(null);
    setNotice(null);
    try {
      await deleteAdminMedia(token, deleteTarget.name);
      setData((current) =>
        current ? { ...current, items: current.items.filter((item) => item.name !== deleteTarget.name) } : current,
      );
      setNotice(`تم حذف ${deleteTarget.name}`);
      setDeleteTarget(null);
    } catch (cause) {
      if (isSessionError(cause)) {
        expire();
        return;
      }
      if (cause instanceof ApiError && cause.code === "MEDIA_IN_USE") {
        setError("الملف مستخدم في منتج أو موكاب أو طلب — مش هينفع يتحذف من هنا.");
      } else if (cause instanceof ApiError && cause.code === "MEDIA_DRIVER") {
        setError("التخزين الحالي (Vercel Blob) مش بيدعم الحذف من اللوحة.");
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
        <PageHeader title="مكتبة الوسائط" description="ملفات التصميم المرفوعة." />
        <PendingApiCard
          title="مكتبة الوسائط"
          body="الشاشة جاهزة، لكن مسارات مكتبة الوسائط لسه مش منشورة على الـAPI الحي."
          endpoints={["GET /api/admin/media?limit=50", "DELETE /api/admin/media/:name"]}
        />
      </div>
    );
  }

  const driver = data ? DRIVERS[data.driver] || data.driver : "";
  const totalBytes = (data?.items || []).reduce((sum, item) => sum + item.bytes, 0);

  return (
    <div>
      <PageHeader
        title="مكتبة الوسائط"
        description={
          data
            ? `${data.items.length} ملف · ${readableSize(totalBytes)} · التخزين: ${driver}`
            : "ملفات التصميم المرفوعة من العملاء والمنتجات."
        }
        actions={
          <button
            type="button"
            onClick={() => {
              setNotice(null);
              setNonce((value) => value + 1);
            }}
            className="btn btn-outline btn-sm"
          >
            <RefreshCw size={16} aria-hidden="true" /> تحديث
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
      {data?.driver === "vercel-blob" ? (
        <div className="mb-4">
          <StatusNote tone="info">
            التخزين الحالي Vercel Blob — الرفع شغال لكن الحذف من اللوحة غير متاح بدون مفتاح حذف.
          </StatusNote>
        </div>
      ) : null}

      <div className="overflow-x-auto border border-line bg-white">
        <table className="admin-table w-full text-sm min-w-[720px]">
          <thead>
            <tr>
              <th>الملف</th>
              <th>النوع</th>
              <th>الحجم</th>
              <th>تاريخ الرفع</th>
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
              {(data?.items || []).map((item) => (
                <tr key={item.name}>
                  <td>
                    <div className="admin-product-cell">
                      <div className="admin-product-thumb">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={assetUrl(item.url)} alt="" loading="lazy" />
                      </div>
                      <div className="min-w-0">
                        <span className="block font-semibold truncate max-w-[240px]" dir="ltr" title={item.name}>
                          {item.name}
                        </span>
                        <a
                          href={assetUrl(item.url)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-violet underline"
                          dir="ltr"
                        >
                          معاينة
                        </a>
                      </div>
                    </div>
                  </td>
                  <td className="text-xs" dir="ltr">
                    {item.mime}
                  </td>
                  <td className="tabular whitespace-nowrap">{readableSize(item.bytes)}</td>
                  <td className="text-xs whitespace-nowrap">{readableDate(item.createdAt)}</td>
                  <td>
                    <span className={`admin-chip ${item.referenced ? "admin-chip-hold" : "admin-chip-delivered"}`}>
                      {item.referenced ? "مستخدم" : "حر"}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        disabled={item.referenced}
                        className="admin-icon-action danger"
                        aria-label={`حذف ${item.name}`}
                        title={item.referenced ? "الملف مستخدم" : "حذف"}
                      >
                        <Trash2 size={16} className={item.referenced ? "opacity-30" : ""} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
        {!loading && data && !data.items.length ? (
          <EmptyState
            icon={<ImageOff size={22} aria-hidden="true" />}
            title="مفيش ملفات لسه"
            body="أي تصميم يرفعه العميل أو صورة منتج ترفعها من المحرر هتظهر هنا."
          />
        ) : null}
      </div>

      <p className="text-xs text-muted mt-3 flex items-start gap-2 leading-relaxed">
        <HardDrive size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
        الملفات المستخدمة في منتج أو موكاب أو طلب محمية من الحذف عشان ما تتكسرش صفحات المتجر أو سجل الطلبات.
      </p>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`تحذف ${deleteTarget?.name}؟`}
        body="الحذف نهائي من مخزن التصميم. الملفات المرتبطة بمنتجات أو طلبات بيتم رفضها تلقائيًا."
        confirmLabel="حذف الملف"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}

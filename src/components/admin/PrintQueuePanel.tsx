"use client";
import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { errorMessage } from "@/lib/api";
import { adminPrintJobs, isSessionError, patchPrintJob, type AdminPrintJob } from "@/lib/admin";
import { useAdmin } from "./AdminProvider";
import { formatDate, PRINT_GROUPS, specValue, StatusChip } from "./labels";
import { EmptyState, PageHeader, StatusNote } from "./ui";

export function PrintQueuePanel() {
  const { token, revision, expire } = useAdmin();
  const [jobs, setJobs] = useState<AdminPrintJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    void (async () => {
      try {
        const next = await adminPrintJobs(token);
        if (!cancelled) {
          setJobs(next);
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

  async function updateJob(id: string, status: string) {
    if (!token) return;
    setError(null);
    setNotice(null);
    try {
      await patchPrintJob(token, id, status);
      setJobs(await adminPrintJobs(token));
      setNotice("تم تحديث حالة الطباعة");
    } catch (cause) {
      if (isSessionError(cause)) {
        expire();
        return;
      }
      setError(errorMessage(cause));
    }
  }

  return (
    <div>
      <PageHeader title="طابور الطباعة" description="ابدأ الطباعة أو اقفل المهمة لما تخلص." />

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

      {loading ? (
        <div className="grid gap-4 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="border border-line bg-white p-4">
              <div className="skeleton h-5 w-24 mb-4" />
              <div className="skeleton admin-skeleton-row mb-2" />
              <div className="skeleton admin-skeleton-row" />
            </div>
          ))}
        </div>
      ) : !jobs.length ? (
        <EmptyState title="مفيش مهام طباعة دلوقتي" body="كل حاجة متظبطة — أول ما يوصل طلب جديد هيظهر هنا." />
      ) : (
        <div className="grid gap-4 xl:grid-cols-3">
          {PRINT_GROUPS.map((group) => {
            const items = jobs.filter((job) => job.status === group.key);
            return (
              <div key={group.key} className="border border-line bg-white">
                <div className="flex items-center justify-between gap-2 border-b border-line bg-paper-2 px-4 py-3">
                  <h3 className="font-bold text-ink text-sm">{group.label}</h3>
                  <span className="text-xs text-muted tabular">{items.length}</span>
                </div>
                <div className="p-3 grid gap-3">
                  {items.map((job) => {
                    const name = specValue(job.spec, "nameAr") || "أمر طباعة";
                    const size = specValue(job.spec, "size");
                    const qty = job.spec?.qty;
                    return (
                      <div key={job.id} className="border border-line p-3">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-bold" dir="ltr">
                            {job.orderNumber}
                          </span>
                          <StatusChip status={job.status} kind="job" />
                        </div>
                        <p className="text-sm">{name}</p>
                        <p className="text-xs text-muted mt-1">
                          {[size, typeof qty === "number" ? `الكمية ${qty}` : ""].filter(Boolean).join(" · ") ||
                            "من غير خيارات"}
                        </p>
                        <div className="flex items-center justify-between gap-2 mt-3">
                          <span className="text-[11px] text-muted">{formatDate(job.updatedAt)}</span>
                          {job.status === "queued" ? (
                            <button type="button" onClick={() => void updateJob(job.id, "printing")} className="btn btn-outline btn-sm">
                              ابدأ الطباعة
                            </button>
                          ) : null}
                          {job.status === "printing" ? (
                            <button type="button" onClick={() => void updateJob(job.id, "done")} className="btn btn-violet btn-sm">
                              تم
                            </button>
                          ) : null}
                          {job.status === "hold" ? (
                            <button type="button" onClick={() => void updateJob(job.id, "queued")} className="btn btn-outline btn-sm">
                              رجّع للانتظار
                            </button>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                  {!items.length ? (
                    <p className="text-sm text-muted p-4 text-center">
                      {group.key === "done" ? "مفيش مهام منتهية." : "مفيش مهام هنا."}
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

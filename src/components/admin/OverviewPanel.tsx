"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Check,
  FolderTree,
  Loader2,
  Package,
  Palette,
  Printer,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { errorMessage } from "@/lib/api";
import { adminStats, isSessionError, type AdminStats } from "@/lib/admin";
import { useAdmin } from "./AdminProvider";
import { money, StatusChip } from "./labels";
import { EmptyState, PageHeader, StatusNote } from "./ui";

export function OverviewPanel() {
  const { token, revision, expire } = useAdmin();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    void (async () => {
      try {
        const next = await adminStats(token);
        if (!cancelled) {
          setStats(next);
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

  if (loading) {
    return (
      <div>
        <PageHeader title="نظرة عامة" description="ملخص سريع لحالة المتجر النهاردة." />
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="border border-line bg-white p-5">
              <div className="skeleton h-4 w-24 mb-4" />
              <div className="skeleton h-8 w-20" />
            </div>
          ))}
        </div>
        <p className="text-muted flex items-center gap-2">
          <Loader2 size={16} className="animate-spin" aria-hidden="true" /> بنجيب الإحصائيات…
        </p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div>
        <PageHeader title="نظرة عامة" />
        <EmptyState
          title="مقدرناش نجيب الإحصائيات"
          body={error || "جرّب تحديث الصفحة."}
          action={
            <button type="button" onClick={() => window.location.reload()} className="btn btn-outline">
              إعادة المحاولة
            </button>
          }
        />
      </div>
    );
  }

  const cards = [
    { label: "طلبات مفتوحة", value: stats.orders.toLocaleString("ar-EG"), icon: ShoppingBag },
    { label: "متوقع تحصيله", value: money(stats.expectedEgp), icon: TrendingUp },
    { label: "المحصّل", value: money(stats.collectedEgp), icon: Check },
    { label: "طابور الطباعة", value: stats.printQueue.toLocaleString("ar-EG"), icon: Printer },
  ];

  return (
    <div>
      <PageHeader title="نظرة عامة" description="ملخص سريع لحالة المتجر النهاردة." />

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="border border-line bg-white p-5">
            <card.icon size={20} className="text-violet mb-3" aria-hidden="true" />
            <p className="text-xs text-muted mb-1">{card.label}</p>
            <p className="font-display text-2xl text-ink tabular">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="admin-quick-grid">
        <Link href="/admin/products" className="admin-quick">
          <Package size={20} className="text-violet" aria-hidden="true" />
          <span>
            <b className="block text-ink">إدارة المنتجات</b>
            <span className="text-xs text-muted">إضافة وتعديل وأرشفة</span>
          </span>
        </Link>
        <Link href="/admin/categories" className="admin-quick">
          <FolderTree size={20} className="text-violet" aria-hidden="true" />
          <span>
            <b className="block text-ink">الأقسام</b>
            <span className="text-xs text-muted">تنظيم الكتالوج</span>
          </span>
        </Link>
        <Link href="/admin/brands" className="admin-quick">
          <Palette size={20} className="text-violet" aria-hidden="true" />
          <span>
            <b className="block text-ink">الهوية والبراند</b>
            <span className="text-xs text-muted">الاسم والألوان والتواصل</span>
          </span>
        </Link>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mt-8">
        <div className="border border-line bg-white p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-bold text-ink">آخر الطلبات</h3>
            <Link href="/admin/orders" className="link-arrow text-sm">
              الكل
            </Link>
          </div>
          <div className="divide-y divide-line">
            {stats.recent.map((order) => (
              <Link
                key={order.number}
                href={`/admin/orders?number=${encodeURIComponent(order.number)}`}
                className="w-full min-h-[52px] py-3 flex items-center justify-between gap-3 text-start hover:text-violet"
              >
                <span className="font-semibold" dir="ltr">
                  {order.number}
                </span>
                <StatusChip status={order.status} />
                <span className="tabular">{money(order.total)}</span>
              </Link>
            ))}
            {!stats.recent.length ? <p className="text-sm text-muted py-4">مفيش طلبات بعد.</p> : null}
          </div>
        </div>

        <div className="border border-line bg-white p-5">
          <h3 className="font-bold text-ink mb-4">مخزون منخفض</h3>
          <div className="divide-y divide-line">
            {stats.lowStock.map((item) => (
              <div key={item.slug} className="py-3 flex items-center justify-between gap-3">
                <span>{item.nameAr}</span>
                <span className="text-pink-deep font-bold tabular">{item.stock}</span>
              </div>
            ))}
            {!stats.lowStock.length ? <p className="text-sm text-muted py-4">المخزون كويس.</p> : null}
          </div>
        </div>
      </div>

      {stats.printQueue ? (
        <div className="mt-6">
          <StatusNote tone="warn">
            فيه {stats.printQueue} مهمة طباعة في الانتظار.{" "}
            <Link href="/admin/print" className="underline font-bold">
              افتح طابور الطباعة
            </Link>
          </StatusNote>
        </div>
      ) : null}
    </div>
  );
}

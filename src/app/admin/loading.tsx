import { AdminPanelSkeleton } from "@/components/Skeletons";

export default function AdminLoading() {
  return (
    <div className="py-2" aria-busy="true">
      <span className="sr-only">بنحمّل لوحة الإدارة…</span>
      <AdminPanelSkeleton rows={6} />
    </div>
  );
}

import { PendingPanel } from "@/components/admin/PendingPanel";

export default function AdminCouponsPage() {
  return (
    <PendingPanel
      title="الكوبونات"
      body="شاشة إنشاء وتعديل الكوبونات بتُبنى على مسارات الإدارة الجديدة. لحد ما تُنشر، الكوبونات المتاحة بتتقرأ من الكتالوج ومش قابلة للتعديل من اللوحة."
      endpoints={[
        "GET /api/admin/coupons",
        "POST /api/admin/coupons",
        "PATCH /api/admin/coupons/:id",
        "DELETE /api/admin/coupons/:id",
      ]}
    />
  );
}

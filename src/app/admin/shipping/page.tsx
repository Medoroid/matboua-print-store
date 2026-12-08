import { PendingPanel } from "@/components/admin/PendingPanel";

export default function AdminShippingPage() {
  return (
    <PendingPanel
      title="الشحن والمحافظات"
      body="أسعار الشحن الحالية بتتقرأ من الـ API، لكن تعديلها لكل محافظة محتاج مسارات الإدارة الجديدة. الشاشة هتشتغل تلقائيًا أول ما تُنشر."
      endpoints={[
        "GET /api/admin/shipping",
        "PATCH /api/admin/shipping/:code",
        "POST /api/admin/shipping/zones",
      ]}
    />
  );
}

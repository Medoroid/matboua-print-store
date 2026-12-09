import { PendingPanel } from "@/components/admin/PendingPanel";

export default function AdminMediaPage() {
  return (
    <PendingPanel
      title="مكتبة الوسائط"
      body="رفع صور المنتجات شغّال من داخل محرر المنتج نفسه. مكتبة موحّدة لكل الصور مع الحذف الآمن محتاجة مسارات الإدارة الجديدة."
      endpoints={[
        "GET /api/admin/media",
        "DELETE /api/admin/media/:id",
      ]}
    />
  );
}

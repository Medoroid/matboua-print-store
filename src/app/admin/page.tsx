import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { assetUrl, getBrand } from "@/lib/api";

export const metadata: Metadata = {
  title: "لوحة الإدارة",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const brand = await getBrand().catch(() => null);
  return (
    <AdminDashboard
      brandName={brand?.nameAr || brand?.name}
      brandLogo={brand?.logo ? assetUrl(brand.logo) : null}
    />
  );
}

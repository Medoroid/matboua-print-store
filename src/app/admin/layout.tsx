import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminProvider } from "@/components/admin/AdminProvider";
import { AdminShell } from "@/components/admin/AdminShell";
import { assetUrl, getBrand } from "@/lib/api";

export const metadata: Metadata = {
  title: "لوحة الإدارة",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const brand = await getBrand().catch(() => null);
  return (
    <AdminProvider
      brandName={brand?.nameAr || brand?.name}
      brandLogo={brand?.logo ? assetUrl(brand.logo) : null}
      brand={brand}
    >
      <AdminShell>{children}</AdminShell>
    </AdminProvider>
  );
}

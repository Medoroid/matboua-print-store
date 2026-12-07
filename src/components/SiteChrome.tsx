"use client";
import { usePathname } from "next/navigation";
import { Header } from "./Header";
import { Footer } from "./Footer";
import type { Brand, Category } from "@/lib/api";

export function SiteChrome({
  brand,
  categories,
  children,
}: {
  brand: Brand | null;
  categories: Category[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const admin = pathname.startsWith("/admin");

  return (
    <>
      {admin ? null : <Header brand={brand} categories={categories} />}
      <main id="main">{children}</main>
      {admin ? null : <Footer brand={brand} categories={categories} />}
    </>
  );
}

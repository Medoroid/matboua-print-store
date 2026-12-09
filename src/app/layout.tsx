import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { Amiri, Fraunces, Tajawal } from "next/font/google";
import "./globals.css";
import { SiteChrome } from "@/components/SiteChrome";
import { CartProvider } from "@/lib/cart";
import { ToastProvider } from "@/components/Toast";
import { getBrand, getCategories } from "@/lib/api";
import { SITE, SITE_METADATA } from "@/lib/brand";

export const dynamic = "force-dynamic";

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  display: "swap",
});

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  // Decorative Latin only (brand subtitle); keep it off the critical path.
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand().catch(() => null);
  const name = brand?.nameAr || brand?.name || SITE.fallbackName;
  const title = `${name} | ${SITE_METADATA.tagline}`;
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://matboua-print-store.vercel.app"
  ).replace(/\/$/, "");
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${name}`,
    },
    description: SITE_METADATA.description,
    openGraph: {
      title,
      description: SITE_METADATA.description,
      type: "website",
      locale: "ar_EG",
    },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [brand, categories] = await Promise.all([
    getBrand().catch(() => null),
    getCategories().catch(() => []),
  ]);

  const colors = brand?.colors || {};
  // Only inject accent/decoration colors, NOT ink/paper (design tokens that must stay consistent)
  const brandStyle = {
    ...(colors.violet ? { "--violet": colors.violet } : {}),
    ...(colors.violetDeep ? { "--violet-deep": colors.violetDeep } : {}),
    ...(colors.gold ? { "--gold": colors.gold } : {}),
    ...(colors.amber ? { "--gold-soft": colors.amber } : {}),
    ...(colors.blush ? { "--pink": colors.blush } : {}),
    ...(colors.lavender ? { "--lavender": colors.lavender } : {}),
    ...(colors.night ? { "--night": colors.night } : {}),
    // DO NOT inject ink, paper, ink-2, ink-3, paper-2, line - these are design tokens
  } as CSSProperties;

  return (
    <html lang="ar" dir="rtl" style={brandStyle}>
      <body className={`${tajawal.variable} ${amiri.variable} ${fraunces.variable} antialiased`}>
        <a href="#main" className="skip-link">
          تجاوز إلى المحتوى
        </a>
        <CartProvider>
          <ToastProvider>
            <SiteChrome brand={brand} categories={categories}>
              {children}
            </SiteChrome>
          </ToastProvider>
        </CartProvider>
      </body>
    </html>
  );
}

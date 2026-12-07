import type { Metadata } from "next";
import { Changa, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartProvider } from "@/lib/cart";
import { ToastProvider } from "@/components/Toast";
import { getBrand, getCategories } from "@/lib/api";
import { SITE, SITE_METADATA } from "@/lib/brand";

export const dynamic = "force-dynamic";

const changa = Changa({
  variable: "--font-changa",
  subsets: ["arabic"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const plex = IBM_Plex_Sans_Arabic({
  variable: "--font-plex",
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand().catch(() => null);
  const name = brand?.nameAr || brand?.name || SITE.fallbackName;
  const title = `${name} | ${SITE_METADATA.tagline}`;
  return {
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

  return (
    <html lang="ar" dir="rtl">
      <body className={`${changa.variable} ${plex.variable} antialiased`}>
        <a href="#main" className="skip-link">
          تجاوز إلى المحتوى
        </a>
        <CartProvider>
          <ToastProvider>
            <Header brand={brand} categories={categories} />
            <main id="main">{children}</main>
            <Footer brand={brand} categories={categories} />
          </ToastProvider>
        </CartProvider>
      </body>
    </html>
  );
}

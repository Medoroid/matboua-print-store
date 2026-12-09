import type { Brand } from "@/lib/api";

export type ContactChannel = {
  href: string;
  label: string;
  kind: "whatsapp" | "email" | "phone";
};

/** Real contact channels only. No placeholder numbers or addresses. */
export function contactChannels(brand: Brand | null): ContactChannel[] {
  if (!brand) return [];
  const channels: ContactChannel[] = [];

  const whatsappRaw = brand.whatsapp?.trim();
  if (whatsappRaw) {
    let digits = whatsappRaw.replace(/\D/g, "");
    // wa.me needs an international number; local Egyptian numbers start with 0.
    if (digits.startsWith("0") && digits.length === 11) digits = `20${digits.slice(1)}`;
    const href = /^https?:\/\//i.test(whatsappRaw)
      ? whatsappRaw
      : digits
        ? `https://wa.me/${digits}`
        : "";
    if (href) channels.push({ href, label: "راسلنا على واتساب", kind: "whatsapp" });
  }

  if (brand.supportEmail?.trim()) {
    channels.push({
      href: `mailto:${brand.supportEmail.trim()}`,
      label: "ابعتلنا بريد",
      kind: "email",
    });
  }

  if (brand.shopPhone?.trim()) {
    channels.push({
      href: `tel:${brand.shopPhone.replace(/\s+/g, "")}`,
      label: brand.shopPhone,
      kind: "phone",
    });
  }

  return channels;
}

export const HELP_LINKS = [
  { href: "/orders/track", label: "تتبع طلبك" },
  { href: "/privacy", label: "سياسة الخصوصية" },
  { href: "/terms", label: "الشروط والأحكام" },
  { href: "/shipping", label: "الشحن والتوصيل" },
  { href: "/returns", label: "الاسترجاع والاستبدال" },
  { href: "/faq", label: "الأسئلة الشائعة" },
  { href: "/contact", label: "تواصل معنا" },
] as const;

export const LEGAL_UPDATED = "ديسمبر 2026";

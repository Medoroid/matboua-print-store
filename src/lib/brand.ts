/**
 * Non-brand UI defaults. The displayed store name, latin name and logo always
 * come from GET /api/brand; this file only keeps copy that is not a brand name.
 */
export const SITE = {
  fallbackName: "المتجر",
  latin: "PRINT & GIFT STUDIO",
  heroPill: "استوديو الطباعة والهدايا — القاهرة",
  currencyLabel: "ج.م",
  whatsapp: "",
} as const;

export const SITE_METADATA = {
  tagline: "هدايا ومنتجات طباعة حسب الطلب",
  description:
    "أجندات، تابلوهات، مجات وتيشيرتات مطبوعة حسب الطلب. صمّم منتجك أو اختار من الجاهز، ومعاينة قبل الطباعة.",
} as const;

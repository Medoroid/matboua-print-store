/**
 * Non-brand UI defaults. The displayed store name, latin name and logo always
 * come from GET /api/brand; these values are only used when that request fails.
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
    "أجندات، تابلوهات، مجات وتيشيرتات تُطبع حسب الطلب. صمّم منتجك أو اختار من الجاهز، ومعاينة قبل الطباعة.",
} as const;

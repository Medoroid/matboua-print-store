/**
 * Mockup templates for print-on-demand products.
 *
 * A mockup is a base photo of the product (canvas, mug, shirt, medal, box)
 * plus an optional SVG mask that marks the printable area. The design the
 * customer uploads is painted inside that mask.
 *
 * The admin API may deliver the rows in camelCase or snake_case, and the
 * position payload may arrive as an object or as a JSON string, so every
 * field is read defensively here instead of at each call site.
 */

export type ProductMockupPosition = {
  /** Center of the design inside the print area, 0..1 from the left/top. */
  x: number;
  /** Center of the design inside the print area, 0..1 from the left/top. */
  y: number;
  /** Design width relative to the print area width, 0..1. */
  scale: number;
  /** Clockwise rotation in degrees. */
  rotation: number;
};

export type ProductMockup = {
  id: string;
  /** Machine angle key such as "front", "back", "side", "detail". */
  angle: string;
  /** Arabic label for the angle, shown to the customer. */
  angleAr: string;
  imageUrl: string;
  /** Full or partial SVG describing the printable area. */
  maskSvg: string | null;
  position: ProductMockupPosition;
};

export const DEFAULT_MOCKUP_POSITION: ProductMockupPosition = {
  x: 0.5,
  y: 0.5,
  scale: 0.8,
  rotation: 0,
};

const ANGLE_LABELS: Record<string, string> = {
  front: "أمامي",
  back: "خلفي",
  side: "جانبي",
  left: "يسار",
  right: "يمين",
  detail: "تفاصيل",
  angle: "زاوية",
  closeup: "لقطة قريبة",
  top: "علوي",
  inside: "داخلي",
  lifestyle: "استخدام",
};

export function angleLabel(angle: string, explicit?: string) {
  if (explicit && explicit.trim()) return explicit.trim();
  return ANGLE_LABELS[angle] || ANGLE_LABELS[angle.toLowerCase()] || angle;
}

function toNumber(value: unknown, fallback: number) {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function parsePosition(value: unknown): Record<string, unknown> {
  if (!value) return {};
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  if (typeof value === "object") return value as Record<string, unknown>;
  return {};
}

/** Turns one raw API row into a usable mockup, or null when it has no image. */
export function normalizeMockup(raw: unknown, index = 0): ProductMockup | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;

  const imageUrl = String(
    item.imageUrl || item.image_url || item.url || item.src || item.baseImage || item.base_image || "",
  ).trim();
  if (!imageUrl) return null;

  const rawPosition = parsePosition(item.position ?? item.positionJson ?? item.position_json ?? item.transform);
  const maskSvg =
    typeof item.maskSvg === "string" && item.maskSvg.trim()
      ? item.maskSvg
      : typeof item.mask_svg === "string" && item.mask_svg.trim()
        ? item.mask_svg
        : null;

  const angle = String(item.angle || item.angleCode || item.angle_code || item.code || "front").trim() || "front";
  const angleAr = String(item.angleAr || item.angle_ar || item.labelAr || item.label_ar || "").trim();

  return {
    id: String(item.id || item.mockupId || item.mockup_id || `mockup-${index}`),
    angle,
    angleAr: angleLabel(angle, angleAr),
    imageUrl,
    maskSvg,
    position: {
      x: clamp(toNumber(rawPosition.x, DEFAULT_MOCKUP_POSITION.x), 0, 1),
      y: clamp(toNumber(rawPosition.y, DEFAULT_MOCKUP_POSITION.y), 0, 1),
      scale: clamp(
        toNumber(rawPosition.scale ?? rawPosition.zoom ?? rawPosition.width ?? rawPosition.height, DEFAULT_MOCKUP_POSITION.scale),
        0.05,
        4,
      ),
      rotation: toNumber(rawPosition.rotation ?? rawPosition.rotate, DEFAULT_MOCKUP_POSITION.rotation),
    },
  };
}

export function normalizeMockups(raw: unknown): ProductMockup[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, index) => normalizeMockup(item, index))
    .filter((item): item is ProductMockup => item !== null);
}

/** Pulls the mockup list out of a product payload whatever key it arrived under. */
export function readMockups(product: unknown): ProductMockup[] {
  if (!product || typeof product !== "object") return [];
  const item = product as Record<string, unknown>;
  return normalizeMockups(item.mockups ?? item.productMockups ?? item.product_mockups);
}

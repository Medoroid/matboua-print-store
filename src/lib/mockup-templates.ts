import raw from "@/data/mockup-templates.json";

/**
 * Mockup template contract (copied verbatim from
 * Shared/galaxy-store/assets/mockup-templates.json).
 *
 * The backend serves the same data from GET /api/mockup-templates after release.
 * Until that route is live, the storefront reads this local copy and the PNGs
 * from /media/mockups/{kind}.png (copied into public/ for now).
 */
export type MockupKind = "canvas" | "mug" | "tshirt" | "hoodie" | "medal" | "box" | "agenda";

export type RectPrintArea = { shape: "rect"; x: number; y: number; w: number; h: number };
export type CirclePrintArea = { shape: "circle"; cx: number; cy: number; r: number };
export type PrintArea = RectPrintArea | CirclePrintArea;

export type MockupTemplate = {
  type: MockupKind;
  nameAr: string;
  printArea: PrintArea;
  safeMargin: number;
  angles: string[];
};

const source = raw as unknown as { templates: Record<MockupKind, MockupTemplate> };

/** All mockup images have the same 4:5 canvas (2000x2500). */
export const MOCKUP_ASPECT = 4 / 5;
/** width / height for a 4:5 canvas, used to convert a width-based margin to height. */
const WIDTH_PER_HEIGHT = MOCKUP_ASPECT;

export const MOCKUP_IMAGE_BASE = "/media/mockups";

export const MOCKUP_KINDS = Object.keys(source.templates) as MockupKind[];

export function mockupTemplate(kind: MockupKind) {
  return source.templates[kind];
}

export function mockupImage(kind: MockupKind) {
  return `${MOCKUP_IMAGE_BASE}/${kind}.png`;
}

export type SafeAreaStyle = {
  left: string;
  top: string;
  width: string;
  height: string;
  borderRadius?: string;
};

/**
 * Full print area (before the safe inset), used to draw the outer boundary so
 * the safe margin is visible instead of only implied by the inner dashed box.
 */
export function printAreaStyle(template: MockupTemplate): SafeAreaStyle {
  const { printArea } = template;
  if (printArea.shape === "circle") {
    return {
      left: `${(printArea.cx - printArea.r) * 100}%`,
      top: `${(printArea.cy - printArea.r * WIDTH_PER_HEIGHT) * 100}%`,
      width: `${2 * printArea.r * 100}%`,
      height: `${2 * printArea.r * WIDTH_PER_HEIGHT * 100}%`,
      borderRadius: "50%",
    };
  }
  return {
    left: `${printArea.x * 100}%`,
    top: `${printArea.y * 100}%`,
    width: `${printArea.w * 100}%`,
    height: `${printArea.h * 100}%`,
  };
}

/**
 * Position of the safe print area, relative to the mockup image.
 * `safeMargin` is a fraction of the image width, so the vertical inset is
 * converted through the 4:5 ratio to keep the physical margin even.
 */
export function safeAreaStyle(template: MockupTemplate): SafeAreaStyle {
  const { printArea, safeMargin } = template;
  const verticalMargin = safeMargin * WIDTH_PER_HEIGHT;

  if (printArea.shape === "circle") {
    const r = Math.max(printArea.r - safeMargin, 0.01);
    const diameterOfHeight = 2 * r * WIDTH_PER_HEIGHT;
    return {
      left: `${(printArea.cx - r) * 100}%`,
      top: `${(printArea.cy - r * WIDTH_PER_HEIGHT) * 100}%`,
      width: `${2 * r * 100}%`,
      height: `${diameterOfHeight * 100}%`,
      borderRadius: "50%",
    };
  }

  return {
    left: `${(printArea.x + safeMargin) * 100}%`,
    top: `${(printArea.y + verticalMargin) * 100}%`,
    width: `${Math.max(printArea.w - 2 * safeMargin, 0.01) * 100}%`,
    height: `${Math.max(printArea.h - 2 * verticalMargin, 0.01) * 100}%`,
  };
}

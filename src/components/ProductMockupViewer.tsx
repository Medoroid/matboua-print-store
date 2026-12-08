"use client";
import Image from "next/image";
import { mockupImage, mockupTemplate, safeAreaStyle, type MockupKind } from "@/lib/mockup-templates";

/**
 * Customer-facing design preview: the product mockup PNG is the background and
 * the uploaded artwork sits inside the template's print area, inset by
 * safeMargin. The medal template uses a circle, so its area is clipped round.
 *
 * Artwork fits (`object-contain`) instead of cropping: nothing the customer
 * uploaded is hidden in the preview.
 */
export function ProductMockupViewer({
  kind,
  productName,
  artworkUrl,
  text,
  className = "absolute inset-0",
}: {
  kind: MockupKind;
  productName: string;
  artworkUrl?: string | null;
  text?: string;
  className?: string;
}) {
  const template = mockupTemplate(kind);
  const area = safeAreaStyle(template);
  const typed = text?.trim() || "";
  const hasDesign = Boolean(artworkUrl || typed);
  const label = hasDesign
    ? `معاينة تصميمك على ${productName}`
    : `منطقة الطباعة على ${productName} — أضف تصميمك لتراه هنا`;

  return (
    <div className={`mockup-stage ${className}`} role="img" aria-label={label}>
      <Image
        src={mockupImage(kind)}
        alt=""
        aria-hidden="true"
        fill
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-contain"
      />
      <div
        className="mockup-print-area"
        data-empty={hasDesign ? "false" : "true"}
        style={{
          left: area.left,
          top: area.top,
          width: area.width,
          height: area.height,
          borderRadius: area.borderRadius,
        }}
      >
        {artworkUrl ? (
          <Image
            src={artworkUrl}
            alt={`تصميمك على ${productName}`}
            fill
            sizes="(min-width: 1024px) 35vw, 70vw"
            className="object-contain"
          />
        ) : typed ? (
          <span className="mockup-text">{typed}</span>
        ) : (
          <span className="mockup-hint" aria-hidden="true">
            تصميمك هنا
          </span>
        )}
      </div>
    </div>
  );
}

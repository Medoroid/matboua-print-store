"use client";
import Image from "next/image";
import { useState } from "react";
import {
  mockupImage,
  mockupTemplate,
  printAreaStyle,
  safeAreaStyle,
  type MockupKind,
} from "@/lib/mockup-templates";
import type { ProductMockup } from "@/lib/mockups";

/**
 * Customer-facing design preview: the product mockup PNG is the background and
 * the uploaded artwork sits inside the template's safe print area (the outer
 * boundary shows the full area, the dashed inner box the safe margin). The medal
 * template uses a circle, so both boxes are clipped round.
 *
 * When the product has more than one mockup (front/back/side…), the customer
 * can switch angle; the chosen angle's own image and transform are used. With a
 * single mockup (today's catalog) no switcher is rendered.
 *
 * Artwork fits (`object-contain`) instead of cropping: nothing the customer
 * uploaded is hidden in the preview. If a mockup image fails, the type's local
 * PNG is tried next and a written fallback replaces it if both fail.
 */
export function ProductMockupViewer({
  kind,
  productName,
  artworkUrl,
  text,
  mockups = [],
  className = "absolute inset-0",
}: {
  kind: MockupKind;
  productName: string;
  artworkUrl?: string | null;
  text?: string;
  mockups?: ProductMockup[];
  className?: string;
}) {
  const [angleIndex, setAngleIndex] = useState(0);
  const [failed, setFailed] = useState<string[]>([]);
  const [artworkFailed, setArtworkFailed] = useState(false);
  const template = mockupTemplate(kind);
  const area = safeAreaStyle(template);
  const boundary = printAreaStyle(template);
  const typed = text?.trim() || "";
  const hasDesign = Boolean(artworkUrl || typed);

  const selected = mockups[angleIndex] || mockups[0] || null;
  const candidates = [selected?.imageUrl, mockupImage(kind)].filter(
    (candidate): candidate is string => Boolean(candidate),
  );
  const background = candidates.find((candidate) => !failed.includes(candidate));
  const artworkTransform = selected
    ? `scale(${selected.position.scale}) rotate(${selected.position.rotation}deg)`
    : undefined;

  const label = hasDesign
    ? `معاينة تصميمك على ${productName}`
    : `منطقة الطباعة على ${productName} — أضف تصميمك لتراه هنا`;

  return (
    <div className={`mockup-stage ${className}`} role="img" aria-label={label}>
      {background ? (
        <Image
          src={background}
          alt=""
          aria-hidden="true"
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-contain"
          onError={() =>
            setFailed((current) =>
              current.includes(background) ? current : [...current, background],
            )
          }
        />
      ) : (
        <div className="mockup-fallback" role="status">
          <span className="mockup-fallback-mark" aria-hidden="true" />
          <span>تعذّر تحميل صورة المعاينة. التصميم محفوظ وهيتراجع قبل الطباعة.</span>
        </div>
      )}

      <div
        className="mockup-print-boundary"
        aria-hidden="true"
        style={{
          left: boundary.left,
          top: boundary.top,
          width: boundary.width,
          height: boundary.height,
          borderRadius: boundary.borderRadius,
        }}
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
        {artworkUrl && !artworkFailed ? (
          <div className="absolute inset-0" style={{ transform: artworkTransform }}>
            <Image
              src={artworkUrl}
              alt={`تصميمك على ${productName}`}
              fill
              sizes="(min-width: 1024px) 35vw, 70vw"
              className="object-contain"
              onError={() => setArtworkFailed(true)}
            />
          </div>
        ) : artworkFailed ? (
          <span className="mockup-text">تعذّر عرض الملف — هيتم مراجعته قبل الطباعة.</span>
        ) : typed ? (
          <span className="mockup-text">{typed}</span>
        ) : (
          <span className="mockup-hint" aria-hidden="true">
            منطقة الطباعة الآمنة — تصميمك هنا
          </span>
        )}
      </div>

      {mockups.length > 1 ? (
        <div className="mockup-angles" role="group" aria-label="زاوية العرض">
          {mockups.map((mockup, index) => (
            <button
              key={mockup.id}
              type="button"
              aria-pressed={index === angleIndex}
              onClick={() => setAngleIndex(index)}
            >
              {mockup.angleAr}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

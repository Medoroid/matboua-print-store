"use client";
import { useId, useRef, useState } from "react";
import { ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import { assetUrl, errorMessage, uploadArtwork } from "@/lib/api";

const ACCEPT = "image/jpeg,image/png,image/webp";

export function ProductGallery({
  image,
  gallery,
  onImageChange,
  onGalleryChange,
}: {
  image: string;
  gallery: string[];
  onImageChange: (value: string) => void;
  onGalleryChange: (value: string[]) => void;
}) {
  const [uploading, setUploading] = useState<"main" | "gallery" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const mainRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const mainId = useId();
  const galleryId = useId();

  async function upload(file: File | undefined, target: "main" | "gallery") {
    if (!file) return;
    setError(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("الصورة لازم تكون JPG أو PNG أو WEBP.");
      return;
    }
    setUploading(target);
    try {
      const result = await uploadArtwork(file);
      if (target === "main") onImageChange(result.url);
      else onGalleryChange([...gallery, result.url]);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setUploading(null);
      if (mainRef.current) mainRef.current.value = "";
      if (galleryRef.current) galleryRef.current.value = "";
    }
  }

  function addFiles(files: FileList | null) {
    if (!files?.length) return;
    void (async () => {
      setError(null);
      setUploading("gallery");
      const next = [...gallery];
      try {
        for (const file of Array.from(files)) {
          if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            throw new Error("في ملف مش صورة مدعومة (JPG/PNG/WEBP).");
          }
          const result = await uploadArtwork(file);
          next.push(result.url);
          onGalleryChange([...next]);
        }
      } catch (cause) {
        setError(errorMessage(cause));
      } finally {
        setUploading(null);
        if (galleryRef.current) galleryRef.current.value = "";
      }
    })();
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= gallery.length) return;
    const next = [...gallery];
    [next[index], next[target]] = [next[target], next[index]];
    onGalleryChange(next);
  }

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-xs font-bold text-muted mb-2">الصورة الأساسية</p>
        <div className="admin-image-main">
          <div className="admin-image-preview">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={assetUrl(image)} alt="الصورة الأساسية للمنتج" />
            ) : (
              <span className="text-xs text-muted text-center px-3">
                مفيش صورة أساسية — هيتعرض الرسم البرمجي للمنتج.
              </span>
            )}
            {image ? <span className="admin-image-flag">أساسية</span> : null}
          </div>
          <div className="grid gap-2">
            <label htmlFor={mainId} className="btn btn-outline btn-sm cursor-pointer">
              {uploading === "main" ? (
                <>
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" /> بنرفع…
                </>
              ) : (
                <>
                  <ImagePlus size={16} aria-hidden="true" /> ارفع صورة أساسية
                </>
              )}
            </label>
            <input
              ref={mainRef}
              id={mainId}
              type="file"
              accept={ACCEPT}
              className="sr-only"
              disabled={uploading !== null}
              onChange={(event) => void upload(event.target.files?.[0], "main")}
            />
            <button
              type="button"
              className="btn btn-ghost btn-sm text-pink-deep"
              onClick={() => onImageChange("")}
              disabled={!image || uploading !== null}
            >
              <Trash2 size={16} aria-hidden="true" /> شيل الصورة
            </button>
          </div>
        </div>
        <label className="block mt-3">
          <span className="text-xs font-bold text-muted mb-1 block">أو رابط الصورة</span>
          <input
            className="field"
            dir="ltr"
            placeholder="/media/products/my-product.png أو https://…"
            value={image}
            onChange={(event) => onImageChange(event.target.value)}
          />
        </label>
      </div>

      <div>
        <div className="flex items-center justify-between gap-3 mb-2">
          <p className="text-xs font-bold text-muted">
            معرض الصور <span className="font-normal">({gallery.length})</span>
          </p>
          <label htmlFor={galleryId} className="btn btn-outline btn-sm cursor-pointer">
            {uploading === "gallery" ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" /> بنرفع…
              </>
            ) : (
              <>
                <ImagePlus size={16} aria-hidden="true" /> ارفع صور
              </>
            )}
          </label>
          <input
            ref={galleryRef}
            id={galleryId}
            type="file"
            accept={ACCEPT}
            multiple
            className="sr-only"
            disabled={uploading !== null}
            onChange={(event) => addFiles(event.target.files)}
          />
        </div>

        {gallery.length ? (
          <ul className="admin-gallery-grid">
            {gallery.map((url, index) => (
              <li key={`${url}-${index}`} className="admin-gallery-item">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={assetUrl(url)} alt={`صورة ${index + 1}`} />
                <div className="admin-gallery-tools">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label="حرّك لليمين"
                    className="admin-gallery-btn"
                  >
                    ›
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === gallery.length - 1}
                    aria-label="حرّك لليسار"
                    className="admin-gallery-btn"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() => onGalleryChange(gallery.filter((_, item) => item !== index))}
                    aria-label="شيل الصورة من المعرض"
                    className="admin-gallery-btn danger"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                {index === 0 ? (
                  <span className="admin-gallery-star" aria-label="أول صورة في المعرض">
                    <Star size={12} fill="currentColor" />
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted border border-dashed border-line p-6 text-center">
            مفيش صور في المعرض. ارفع أكتر من صورة عشان معرض المنتج يبقى كامل.
          </p>
        )}

        <p className="text-[12px] text-muted mt-2 leading-relaxed">
          الصور بتتحفظ جوه المنتج. أول صورة في المعرض بتظهر بعد الصورة الأساسية في صفحة المنتج.
        </p>
      </div>

      {error ? (
        <p className="text-[12.5px] text-pink-deep" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

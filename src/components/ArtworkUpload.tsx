"use client";
import { useId, useRef, useState } from "react";
import { FileText, Loader2, Trash2, Upload as UploadIcon } from "lucide-react";
import { errorMessage, uploadArtwork, type Upload } from "@/lib/api";

const ACCEPT = "image/jpeg,image/png,image/webp";
const MAX_BYTES = 12 * 1024 * 1024;

function readableSize(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} ميجا` : `${Math.round(bytes / 1024)} كيلو`;
}

export function ArtworkUpload({
  onUpload,
  label = "ملف التصميم",
  optional = true,
}: {
  onUpload: (upload: Upload | null) => void;
  label?: string;
  optional?: boolean;
}) {
  const [upload, setUpload] = useState<Upload | null>(null);
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("الملف لازم يكون JPG أو PNG أو WEBP.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("الملف أكبر من ١٢ ميجا.");
      return;
    }
    setLoading(true);
    setFileName(file.name);
    setFileSize(file.size);
    try {
      const result = await uploadArtwork(file);
      setUpload(result);
      onUpload(result);
    } catch (cause) {
      setUpload(null);
      onUpload(null);
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  };

  const remove = () => {
    setUpload(null);
    setFileName("");
    setFileSize(0);
    setError(null);
    onUpload(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      <p className="text-[13px] font-semibold text-ink mb-2">
        {label} {optional ? "(اختياري)" : "*"}
      </p>
      <label
        htmlFor={inputId}
        className="relative flex flex-col items-center justify-center gap-2 border-2 border-dashed border-line bg-paper-2 p-8 text-center cursor-pointer hover:border-violet transition-colors min-h-[140px]"
        aria-busy={loading}
      >
        {loading ? <Loader2 size={26} className="text-violet animate-spin" /> : <UploadIcon size={26} className="text-violet" />}
        <span className="font-semibold text-ink text-sm">
          {loading ? "بنرفع الملف…" : "اسحب ملفك هنا أو اضغط للرفع"}
        </span>
        <span className="text-xs text-muted">JPG أو PNG أو WEBP — حتى ١٢ ميجا</span>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          accept={ACCEPT}
          aria-label={label}
          onChange={(event) => handleFile(event.target.files?.[0])}
        />
      </label>

      {upload ? (
        <div className="flex items-center gap-3 mt-3 border border-line bg-white p-3">
          <FileText size={18} className="text-violet shrink-0" />
          <span className="flex-1 min-w-0 text-sm truncate">{fileName}</span>
          <span className="text-xs text-muted tabular whitespace-nowrap">{readableSize(fileSize)}</span>
          <span className="text-xs text-ok font-semibold whitespace-nowrap">اترفع</span>
          <button type="button" onClick={remove} className="icon-btn !w-11 !h-11" aria-label="إزالة الملف">
            <Trash2 size={16} />
          </button>
        </div>
      ) : null}

      {error ? (
        <p className="text-[12.5px] text-pink-deep mt-2 flex items-start gap-2" role="alert">
          <span aria-hidden="true">!</span> {error}
        </p>
      ) : null}
    </div>
  );
}

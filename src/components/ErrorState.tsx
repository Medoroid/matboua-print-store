"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

/**
 * Shared fallback for route-level error boundaries. Kept as a client component
 * so every `error.tsx` stays a three-line file and the copy stays consistent.
 */
export function ErrorState({
  error,
  retry,
  title = "حصلت مشكلة غير متوقعة",
  description = "الصفحة ما اتحمّلتش كاملة. جرّب تاني، ولو المشكلة كملت كلّمنا وهنراجعها.",
  homeLabel = "الرئيسية",
}: {
  error: unknown;
  retry: () => void;
  title?: string;
  description?: string;
  homeLabel?: string;
}) {
  useEffect(() => {
    // Error boundaries have no server logs on the client; keep one console line
    // with the digest so a support report can be matched to server logs.
    console.error("[route-error]", error);
  }, [error]);

  return (
    <div className="container-page py-24 sm:py-32">
      <div className="empty-state max-w-xl mx-auto" role="alert">
        <span className="stamp text-pink-deep border-pink-deep mb-6">
          <AlertTriangle size={14} /> خطأ
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink mb-3">{title}</h1>
        <p className="text-muted leading-relaxed mb-8">{description}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => retry()} className="btn btn-primary">
            <RotateCcw size={17} /> جرّب تاني
          </button>
          <Link href="/" className="btn btn-outline">
            {homeLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}

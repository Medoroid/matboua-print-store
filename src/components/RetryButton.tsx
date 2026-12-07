"use client";

import { RotateCw } from "lucide-react";

export function RetryButton({ label = "إعادة المحاولة" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.location.reload()} className="btn btn-primary">
      <RotateCw size={16} />
      {label}
    </button>
  );
}

import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";

export function ApiNotice({ message }: { message: string }) {
  return (
    <div className="api-notice" role="status">
      <AlertTriangle size={18} className="shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  href = "/",
  label = "العودة للرئيسية",
}: {
  title: string;
  description?: string;
  href?: string;
  label?: string;
}) {
  return (
    <div className="empty-state">
      <h2 className="font-display text-2xl font-extrabold text-ink mb-2">{title}</h2>
      {description ? <p className="text-muted mb-6 max-w-md mx-auto">{description}</p> : null}
      <Link href={href} className="btn-primary inline-flex">
        {label}
        <ArrowLeft size={18} />
      </Link>
    </div>
  );
}

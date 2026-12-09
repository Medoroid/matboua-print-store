"use client";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";

/* --------------------------------- Modal -------------------------------- */

const MODAL_SIZES = {
  sm: "max-w-md",
  md: "max-w-2xl",
  lg: "max-w-4xl",
  xl: "max-w-6xl",
} as const;

export type ModalSize = keyof typeof MODAL_SIZES;

export function Modal({
  open,
  title,
  description,
  size = "md",
  busy = false,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  description?: string;
  size?: ModalSize;
  busy?: boolean;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closeHandler = useRef(onClose);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    closeHandler.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) {
        event.stopPropagation();
        closeHandler.current();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previous?.focus?.();
    };
  }, [open, busy]);

  if (!open) return null;

  return (
    <div
      className="admin-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className={`admin-dialog ${MODAL_SIZES[size]}`}
      >
        <header className="admin-dialog-head">
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-xl text-ink leading-tight">
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} className="text-xs text-muted mt-1">
                {description}
              </p>
            ) : null}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            disabled={busy}
            className="icon-btn !h-11 !w-11 shrink-0"
            aria-label="إغلاق"
          >
            <X size={18} />
          </button>
        </header>
        <div className="admin-dialog-body">{children}</div>
        {footer ? <footer className="admin-dialog-foot">{footer}</footer> : null}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "تأكيد",
  busy = false,
  tone = "danger",
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  busy?: boolean;
  tone?: "danger" | "primary";
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) onCancel();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="admin-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel();
      }}
    >
      <div className="admin-modal" role="alertdialog" aria-modal="true" aria-labelledby="admin-confirm-title">
        <h3 id="admin-confirm-title" className="font-display text-xl text-ink mb-2">
          {title}
        </h3>
        <p className="text-sm text-muted leading-relaxed mb-6 whitespace-pre-line">{body}</p>
        <div className="flex justify-end gap-3">
          <button ref={cancelRef} type="button" onClick={onCancel} className="btn btn-outline">
            رجوع
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={`btn ${tone === "danger" ? "btn-danger" : "btn-violet"}`}
          >
            {busy ? "لحظة…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- Fields -------------------------------- */

export function Field({
  label,
  hint,
  error,
  required,
  ltr,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  ltr?: boolean;
  children: (id: string) => ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-bold text-muted mb-2">
        {label} {required ? <span className="text-pink-deep">*</span> : null}
      </label>
      <div dir={ltr ? "ltr" : undefined}>{children(id)}</div>
      {error ? (
        <p className="text-[12px] text-pink-deep mt-1.5" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[12px] text-muted mt-1.5 leading-relaxed">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextInput({
  id,
  value,
  onChange,
  placeholder,
  disabled,
  dir,
  maxLength,
  invalid,
  type = "text",
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  dir?: "ltr" | "rtl";
  maxLength?: number;
  invalid?: boolean;
  type?: string;
}) {
  return (
    <input
      id={id}
      type={type}
      className="field"
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      dir={dir}
      maxLength={maxLength}
      aria-invalid={invalid || undefined}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export function TextArea({
  id,
  value,
  onChange,
  placeholder,
  rows = 4,
  maxLength,
  invalid,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  invalid?: boolean;
}) {
  return (
    <textarea
      id={id}
      className="field resize-y"
      style={{ minHeight: `${rows * 26}px` }}
      value={value}
      placeholder={placeholder}
      maxLength={maxLength}
      aria-invalid={invalid || undefined}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export function SelectInput({
  id,
  value,
  onChange,
  options,
  disabled,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
}) {
  return (
    <select
      id={id}
      className="field"
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
  disabled,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hint?: string;
  disabled?: boolean;
}) {
  return (
    <label className="admin-toggle">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="admin-toggle-track" aria-hidden="true" />
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-ink">{label}</span>
        {hint ? <span className="block text-[12px] text-muted leading-relaxed">{hint}</span> : null}
      </span>
    </label>
  );
}

/* -------------------------------- Layout -------------------------------- */

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="admin-page-head">
      <div className="min-w-0">
        <h2 className="font-display text-2xl text-ink">{title}</h2>
        {description ? <p className="text-sm text-muted mt-1">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
  icon,
}: {
  title: string;
  body?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="admin-empty">
      {icon ? <div className="admin-empty-icon">{icon}</div> : null}
      <p className="font-display text-lg text-ink">{title}</p>
      {body ? <p className="text-sm text-muted mt-1 max-w-md mx-auto leading-relaxed">{body}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function StatusNote({
  tone = "info",
  children,
}: {
  tone?: "info" | "warn" | "ok";
  children: ReactNode;
}) {
  return (
    <div className={`admin-note admin-note-${tone}`} role={tone === "warn" ? "alert" : "status"}>
      <span className="shrink-0 mt-0.5" aria-hidden="true">
        {tone === "warn" ? <AlertTriangle size={16} /> : <span className="admin-note-dot" />}
      </span>
      <div className="flex-1 text-sm leading-relaxed">{children}</div>
    </div>
  );
}

export function PendingApiCard({
  title,
  body,
  endpoints,
}: {
  title: string;
  body: string;
  endpoints: string[];
}) {
  return (
    <div className="admin-pending">
      <div className="admin-pending-badge">
        <Loader2 size={14} className="animate-spin" aria-hidden="true" /> بانتظار الـAPI
      </div>
      <h3 className="font-display text-lg text-ink mt-3">{title}</h3>
      <p className="text-sm text-muted mt-1 leading-relaxed max-w-xl">{body}</p>
      <ul className="admin-pending-list">
        {endpoints.map((endpoint) => (
          <li key={endpoint}>
            <code dir="ltr">{endpoint}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TableSkeleton({ rows = 6, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <tbody aria-hidden="true">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={`skeleton-${rowIndex}`}>
          <td colSpan={columns} className="p-0">
            <div className="skeleton admin-skeleton-row m-2" />
          </td>
        </tr>
      ))}
    </tbody>
  );
}

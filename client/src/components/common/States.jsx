import { AlertCircle, RefreshCw } from "lucide-react";

export function SkeletonCard({ lines = 3 }) {
  return (
    <div className="animate-pulse rounded-xl border border-slate-800 bg-[#111827] p-5">
      <div className="mb-3 h-4 w-1/3 rounded bg-slate-800" />
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className={`mb-2 h-3 rounded bg-slate-800/80 ${idx === lines - 1 ? "w-2/3" : "w-full"}`}
        />
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-[#111827]/80 px-6 py-12 text-center">
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#A78BFA]/25 bg-[#A78BFA]/10 text-[#A78BFA]">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-[#F8FAFC]">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[#94A3B8]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorBanner({ title = "Something went wrong", message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-[#F87171]/35 bg-[#F87171]/10 p-4 text-sm text-red-100 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#F87171]" aria-hidden="true" />
        <div>
          <p className="font-semibold text-[#F8FAFC]">{title}</p>
          <p className="mt-0.5 text-red-200/90">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#F87171]/40 bg-[#111827] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] transition hover:bg-[#171F32]"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Retry
        </button>
      )}
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  busy = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl">
        <h2 id="confirm-modal-title" className="text-lg font-semibold text-[#F8FAFC]">
          {title}
        </h2>
        <p className="mt-2 text-sm text-[#94A3B8]">{description}</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="rounded-lg border border-slate-700 bg-[#171F32] px-4 py-2 text-sm font-medium text-[#F8FAFC] transition hover:border-slate-500 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="rounded-lg bg-[#F87171] px-4 py-2 text-sm font-semibold text-[#080B14] transition hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Deleting..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

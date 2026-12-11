import { CheckCircle2, Info, X } from "lucide-react";
import type { JSX } from "react";

export interface ToastProps {
  message: string;
  tone?: "info" | "success";
  onDismiss?: () => void;
}

export function Toast({ message, tone = "info", onDismiss }: ToastProps): JSX.Element {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-3 rounded-md border border-border bg-surface px-4 py-3 text-ink-900 shadow-2"
    >
      {tone === "success" ? (
        <CheckCircle2 size={16} strokeWidth={1.5} className="shrink-0 text-feedback-success" aria-hidden="true" />
      ) : (
        <Info size={16} strokeWidth={1.5} className="shrink-0 text-ink-700" aria-hidden="true" />
      )}
      <span className="text-[14px] font-medium">{message}</span>
      {onDismiss ? (
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={onDismiss}
          className="ml-2 inline-flex h-6 w-6 items-center justify-center rounded-sm text-ink-500 hover:bg-surface-sunk hover:text-ink-900"
        >
          <X size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

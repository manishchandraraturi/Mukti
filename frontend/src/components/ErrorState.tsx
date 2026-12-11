import { AlertCircle } from "lucide-react";
import type { JSX } from "react";

import { Button } from "./Button";

export interface ErrorStateProps {
  message: string;
  requestId?: string;
  onRetry?: () => void;
}

export function ErrorState({ message, requestId, onRetry }: ErrorStateProps): JSX.Element {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-md border border-border bg-surface p-5 shadow-1"
    >
      <div className="flex items-start gap-3">
        <AlertCircle size={20} strokeWidth={1.5} className="mt-0.5 shrink-0 text-feedback-error" aria-hidden="true" />
        <div>
          <p className="text-[15px] font-semibold text-ink-900">{message}</p>
          {requestId ? (
            <p className="mt-1 font-mono text-[13px] text-ink-500">Request ID: {requestId}</p>
          ) : null}
        </div>
      </div>
      {onRetry ? (
        <Button variant="secondary" size="small" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}

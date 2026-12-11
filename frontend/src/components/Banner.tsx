import { Info, X } from "lucide-react";
import { useState, type JSX } from "react";

export interface BannerProps {
  message?: string;
  dismissible?: boolean;
  onDismiss?: () => void;
}

const DEFAULT_BANNER_COPY = "Decision-support tool. Fictional sample data. A human decides.";

export function Banner({
  message = DEFAULT_BANNER_COPY,
  dismissible = true,
  onDismiss,
}: BannerProps): JSX.Element | null {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Decision-support notice"
      className="flex min-h-[40px] items-center justify-between gap-3 border-b border-border bg-saffron-100 px-4 py-2 text-ink-900 md:px-6"
    >
      <div className="flex items-center gap-2 text-[13px] font-semibold">
        <Info size={16} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </div>
      {dismissible ? (
        <button
          type="button"
          aria-label="Dismiss banner"
          onClick={() => {
            setDismissed(true);
            onDismiss?.();
          }}
          className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-ink-900 hover:bg-saffron-500/20"
        >
          <X size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

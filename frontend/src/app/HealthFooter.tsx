import type { JSX } from "react";

import type { HealthResponse } from "../lib/api/health";

export interface HealthFooterProps {
  health: HealthResponse | null;
}

function dotClassForStatus(status: string): string {
  if (status === "ok") {
    return "bg-feedback-success";
  }
  if (status === "unreachable" || status === "error") {
    return "bg-feedback-error";
  }
  if (status === "not_configured" || status === "disabled") {
    return "bg-feedback-warning";
  }
  return "bg-ink-500";
}

interface ChipProps {
  label: string;
  status: string;
}

function HealthChip({ label, status }: ChipProps): JSX.Element {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-700">
      <span
        aria-hidden="true"
        className={["inline-block h-2 w-2 rounded-pill", dotClassForStatus(status)].join(" ")}
      />
      <span>
        {label}: {status}
      </span>
    </span>
  );
}

export function HealthFooter({ health }: HealthFooterProps): JSX.Element {
  const engineStatus = health ? health.engine.status : "checking";
  const aiStatus = health ? health.ai.status : "checking";
  const ocrStatus = health ? health.ocr.status : "checking";

  return (
    <footer className="border-t border-border bg-paper">
      <div className="mx-auto flex min-h-[48px] max-w-content flex-wrap items-center justify-between gap-3 px-4 py-2 md:px-6">
        <div className="flex flex-wrap items-center gap-4" aria-label="Service health">
          <HealthChip label="Engine" status={engineStatus} />
          <HealthChip label="AI" status={aiStatus} />
          <HealthChip label="OCR" status={ocrStatus} />
        </div>
        <span className="font-mono text-xs text-ink-500">v1.0</span>
      </div>
    </footer>
  );
}

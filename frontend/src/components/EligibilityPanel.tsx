import { AlertTriangle, Info } from "lucide-react";
import type { JSX } from "react";

import type { EligibilityResult } from "../lib/api/types";
import { Card } from "./Card";
import { DetentionTimeline } from "./DetentionTimeline";
import { StatusPill } from "./StatusPill";

export interface EligibilityPanelProps {
  detentionStartDate: string;
  delayByAccusedDays: number;
  result: EligibilityResult;
}

function formatDaysDelta(daysOverdue: number | null): string {
  if (daysOverdue === null) {
    return "Not applicable";
  }
  if (daysOverdue >= 0) {
    return `${daysOverdue} day${daysOverdue === 1 ? "" : "s"} overdue`;
  }
  const remaining = Math.abs(daysOverdue);
  return `in ${remaining} day${remaining === 1 ? "" : "s"}`;
}

export function EligibilityPanel({
  detentionStartDate,
  delayByAccusedDays,
  result,
}: EligibilityPanelProps): JSX.Element {
  const exceedsMaxTerm = result.reasons.some((reason) => reason.code === "EXCEEDS_MAX_TERM");

  return (
    <Card className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill status={result.status} />
          {result.provisional ? (
            <span className="inline-flex items-center rounded-pill border border-border-strong bg-surface-sunk px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.04em] text-ink-900">
              Provisional
            </span>
          ) : null}
        </div>
        <span className="font-mono text-xs text-ink-500">
          As of {result.as_of_date} · {result.engine_version}
        </span>
      </div>

      {exceedsMaxTerm ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-sm border border-status-overdue-fg bg-status-overdue-bg px-3 py-2 text-sm text-status-overdue-fg"
        >
          <AlertTriangle size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            Custody exceeds the maximum term (third proviso to BNSS Section 479(1)). Verify records
            immediately.
          </span>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
            Eligible Date
          </p>
          <p className="mt-1 font-mono text-lg font-medium tabular-nums text-ink-900">
            {result.eligible_date ?? "—"}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
            Days Overdue
          </p>
          <p className="mt-1 font-mono text-lg font-medium tabular-nums text-ink-900">
            {formatDaysDelta(result.days_overdue)}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
            In Custody
          </p>
          <p className="mt-1 font-mono text-lg font-medium tabular-nums text-ink-900">
            {result.days_in_custody} days
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
            Max Term
          </p>
          <p className="mt-1 text-[15px] font-semibold text-ink-900">
            {result.max_punishment_label ?? "—"}
          </p>
        </div>
      </div>

      <DetentionTimeline
        detentionStartDate={detentionStartDate}
        delayByAccusedDays={delayByAccusedDays}
        result={result}
      />

      {result.reasons.length > 0 ? (
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
            Review Reasons
          </h3>
          <ul className="flex flex-col gap-1.5">
            {result.reasons.map((reason) => (
              <li
                key={`${reason.code}-${reason.message}`}
                className="flex items-start gap-2 rounded-sm bg-surface-sunk px-3 py-2 text-sm text-ink-900"
              >
                <span className="font-mono text-xs font-semibold text-ink-700">{reason.code}</span>
                <span className="text-ink-700">{reason.message}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
          Calculation Working
        </h3>
        <ol className="divide-y divide-border rounded-sm border border-border bg-paper">
          {result.working.map((step) => (
            <li key={step.step} className="flex gap-3 px-3 py-2 text-sm text-ink-700">
              <span className="font-display font-semibold tabular-nums text-ink-900">
                {step.step}.
              </span>
              <span>{step.text}</span>
            </li>
          ))}
        </ol>
      </div>

      {result.legal_notes.length > 0 ? (
        <div className="flex flex-col gap-1.5 rounded-sm bg-surface-sunk px-3 py-2.5 text-[13px] text-ink-700">
          {result.legal_notes.map((note) => (
            <p key={note} className="flex items-start gap-2">
              <Info size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-ink-500" aria-hidden="true" />
              <span>{note}</span>
            </p>
          ))}
        </div>
      ) : null}
    </Card>
  );
}

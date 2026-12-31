import { Trash2 } from "lucide-react";
import { useState, type JSX, type KeyboardEvent } from "react";

import { Button } from "../../components/Button";
import { StatusPill } from "../../components/StatusPill";
import type { CaseView } from "../../lib/api/types";

export interface QueueTableProps {
  items: CaseView[];
  deletingCaseId: string | null;
  onOpenCase: (caseId: string) => void;
  onDeleteDemo: (caseId: string) => void;
}

function formatSections(view: CaseView): string {
  if (view.case.sections.length === 0) {
    return "—";
  }
  return view.case.sections.map((ref) => `${ref.act} ${ref.section}`).join(", ");
}

function formatDaysOverdue(days: number | null): string {
  if (days === null) {
    return "—";
  }
  if (days > 0) {
    return `+${days} d`;
  }
  if (days < 0) {
    return `${days} d`;
  }
  return "0 d";
}

function handleRowKeyDown(
  event: KeyboardEvent<HTMLElement>,
  caseId: string,
  onOpenCase: (id: string) => void,
): void {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    onOpenCase(caseId);
  }
}

export function QueueTable({
  items,
  deletingCaseId,
  onOpenCase,
  onDeleteDemo,
}: QueueTableProps): JSX.Element {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-3">
      {/* Desktop & tablet table */}
      <div className="hidden overflow-x-auto rounded-md border border-border bg-surface shadow-1 sm:block">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 z-10 border-b border-border-strong bg-surface-sunk">
            <tr>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
                Case ID
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
                Accused alias
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
                Offence(s)
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
                Eligible date
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
                Days overdue
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
                Status
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((view) => {
              const caseId = view.case.case_id;
              const isConfirming = confirmingId === caseId;
              const isDeleting = deletingCaseId === caseId;

              return (
                <tr
                  key={caseId}
                  tabIndex={0}
                  onClick={() => onOpenCase(caseId)}
                  onKeyDown={(event) => handleRowKeyDown(event, caseId, onOpenCase)}
                  className="h-[52px] cursor-pointer transition-colors duration-[var(--dur-fast)] ease-ledger hover:bg-surface-sunk focus-visible:outline focus-visible:outline-2 focus-visible:outline-feedback-focus focus-visible:-outline-offset-2"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-[13px] font-medium text-ink-900">
                    {caseId}
                  </td>
                  <td className="px-4 py-3 text-[15px] text-ink-900">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>{view.case.accused_alias}</span>
                      {view.case.is_demo ? (
                        <span className="rounded-pill border border-border-strong bg-saffron-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-ink-900">
                          Demo
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px] text-ink-700">
                    {formatSections(view)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-[13px] tabular-nums text-ink-900">
                    {view.result.eligible_date ?? "—"}
                  </td>
                  <td
                    className={[
                      "whitespace-nowrap px-4 py-3 text-right font-mono text-[13px] font-medium tabular-nums",
                      (view.result.days_overdue ?? 0) > 0
                        ? "text-status-overdue-fg"
                        : "text-ink-700",
                    ].join(" ")}
                  >
                    {formatDaysOverdue(view.result.days_overdue)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <StatusPill status={view.result.status} />
                  </td>
                  <td
                    className="whitespace-nowrap px-4 py-3 text-right"
                    onClick={(event) => event.stopPropagation()}
                  >
                    {view.case.is_demo ? (
                      isConfirming ? (
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            size="small"
                            variant="primary"
                            loading={isDeleting}
                            onClick={() => {
                              setConfirmingId(null);
                              onDeleteDemo(caseId);
                            }}
                          >
                            Confirm
                          </Button>
                          <Button
                            size="small"
                            variant="ghost"
                            disabled={isDeleting}
                            onClick={() => setConfirmingId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="small"
                          variant="ghost"
                          aria-label={`Delete demo case ${caseId}`}
                          disabled={isDeleting}
                          onClick={() => setConfirmingId(caseId)}
                        >
                          <span className="inline-flex items-center gap-1 whitespace-nowrap text-ink-700">
                            <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                            Delete
                          </span>
                        </Button>
                      )
                    ) : (
                      <span className="text-xs text-ink-500">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards (360px phone) */}
      <div className="flex flex-col gap-3 sm:hidden">
        {items.map((view) => {
          const caseId = view.case.case_id;
          const isConfirming = confirmingId === caseId;
          const isDeleting = deletingCaseId === caseId;

          return (
            <article
              key={caseId}
              tabIndex={0}
              onClick={() => onOpenCase(caseId)}
              onKeyDown={(event) => handleRowKeyDown(event, caseId, onOpenCase)}
              className="flex cursor-pointer flex-col gap-3 rounded-md border border-border bg-surface p-4 shadow-1 transition-colors hover:bg-surface-sunk focus-visible:outline focus-visible:outline-2 focus-visible:outline-feedback-focus focus-visible:outline-offset-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[13px] font-medium text-ink-900">
                      {caseId}
                    </span>
                    {view.case.is_demo ? (
                      <span className="rounded-pill border border-border-strong bg-saffron-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-ink-900">
                        Demo
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 truncate text-[15px] font-semibold text-ink-900">
                    {view.case.accused_alias}
                  </p>
                </div>
                <StatusPill status={view.result.status} className="shrink-0" />
              </div>

              <dl className="grid grid-cols-2 gap-2 border-t border-border pt-2.5 text-[13px]">
                <div>
                  <dt className="text-xs uppercase tracking-[0.04em] text-ink-500">Offence(s)</dt>
                  <dd className="font-mono text-ink-900">{formatSections(view)}</dd>
                </div>
                <div className="text-right">
                  <dt className="text-xs uppercase tracking-[0.04em] text-ink-500">Eligible</dt>
                  <dd className="font-mono tabular-nums text-ink-900">
                    {view.result.eligible_date ?? "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.04em] text-ink-500">Overdue</dt>
                  <dd
                    className={[
                      "font-mono font-medium tabular-nums",
                      (view.result.days_overdue ?? 0) > 0
                        ? "text-status-overdue-fg"
                        : "text-ink-700",
                    ].join(" ")}
                  >
                    {formatDaysOverdue(view.result.days_overdue)}
                  </dd>
                </div>
              </dl>

              {view.case.is_demo ? (
                <div
                  className="flex justify-end border-t border-border pt-2"
                  onClick={(event) => event.stopPropagation()}
                >
                  {isConfirming ? (
                    <div className="inline-flex items-center gap-2">
                      <Button
                        size="small"
                        variant="primary"
                        loading={isDeleting}
                        onClick={() => {
                          setConfirmingId(null);
                          onDeleteDemo(caseId);
                        }}
                      >
                        Confirm delete
                      </Button>
                      <Button
                        size="small"
                        variant="ghost"
                        disabled={isDeleting}
                        onClick={() => setConfirmingId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      size="small"
                      variant="ghost"
                      disabled={isDeleting}
                      onClick={() => setConfirmingId(caseId)}
                    >
                      <span className="inline-flex items-center gap-1.5 text-ink-700">
                        <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                        Delete demo
                      </span>
                    </Button>
                  )}
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}

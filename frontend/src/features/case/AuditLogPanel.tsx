import { ChevronDown, ChevronRight, History } from "lucide-react";
import { useState, type JSX } from "react";

import { Card } from "../../components/Card";
import type { AuditItem } from "../../lib/api/types";

export interface AuditLogPanelProps {
  items: AuditItem[];
  loading: boolean;
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toISOString().replace("T", " ").slice(0, 19) + " UTC";
}

export function AuditLogPanel({ items, loading }: AuditLogPanelProps): JSX.Element {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
        <h2 className="inline-flex items-center gap-2 text-base font-semibold text-ink-900">
          <History size={16} strokeWidth={1.5} aria-hidden="true" className="text-ink-500" />
          Audit log
        </h2>
        <span className="font-mono text-xs text-ink-500">
          {items.length} {items.length === 1 ? "event" : "events"}
        </span>
      </div>

      <p className="text-xs leading-5 text-ink-500">
        Append-only history of calculations and edits, newest first.
      </p>

      {loading ? (
        <p className="text-[13px] text-ink-500">Loading audit events…</p>
      ) : items.length === 0 ? (
        <p className="text-[13px] text-ink-500">No audit events recorded for this case.</p>
      ) : (
        <ol className="flex flex-col gap-2.5">
          {items.map((item) => {
            const isExpanded = expandedId === item.id;
            return (
              <li
                key={item.id}
                className="rounded-sm border border-border bg-surface-sunk p-3 text-[13px]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.04em] text-ink-900">
                      {item.event}
                    </span>
                    <p className="mt-0.5 text-xs text-ink-700">
                      Actor: <span className="font-medium text-ink-900">{item.actor}</span>
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-ink-500">
                    {item.as_of_date}
                  </span>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-500">
                  <span className="font-mono">{item.engine_version}</span>
                  <span className="font-mono">{formatTimestamp(item.created_at)}</span>
                </div>

                {Object.keys(item.payload).length > 0 ? (
                  <div className="mt-2 border-t border-border pt-2">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-ink-700 hover:text-ink-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-feedback-focus focus-visible:outline-offset-2"
                    >
                      {isExpanded ? (
                        <ChevronDown size={14} strokeWidth={1.5} aria-hidden="true" />
                      ) : (
                        <ChevronRight size={14} strokeWidth={1.5} aria-hidden="true" />
                      )}
                      {isExpanded ? "Hide details" : "Show details"}
                    </button>
                    {isExpanded ? (
                      <pre className="mt-2 max-h-48 overflow-auto rounded-sm border border-border bg-surface p-2 font-mono text-[11px] leading-4 text-ink-700">
                        {JSON.stringify(item.payload, null, 2)}
                      </pre>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      )}
    </Card>
  );
}

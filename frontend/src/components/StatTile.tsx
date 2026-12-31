import type { JSX } from "react";

import { StatusPill, type CaseStatus } from "./StatusPill";

export interface StatTileProps {
  label: string;
  value: number;
  status?: CaseStatus;
  active?: boolean;
  onClick?: () => void;
}

function formatIndianCount(value: number): string {
  if (Math.abs(value) > 9999) {
    return new Intl.NumberFormat("en-IN").format(value);
  }
  return String(value);
}

export function StatTile({ label, value, status, active = false, onClick }: StatTileProps): JSX.Element {
  const interactive = typeof onClick === "function";
  const baseClasses = [
    "flex w-full flex-col items-start gap-2 rounded-md border bg-surface p-4 text-left shadow-1",
    "transition-colors duration-[var(--dur-fast)] ease-ledger",
    active ? "border-saffron-500 bg-saffron-100/40" : "border-border",
    interactive ? "cursor-pointer hover:bg-surface-sunk active:translate-y-px" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      <div className="flex w-full flex-wrap items-center justify-between gap-1.5">
        <span className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">{label}</span>
        {status ? <StatusPill status={status} className="whitespace-nowrap" /> : null}
      </div>
      <span className="font-display text-[32px] font-semibold leading-[40px] tabular-nums text-ink-900">
        {formatIndianCount(value)}
      </span>
    </>
  );

  if (interactive) {
    return (
      <button type="button" onClick={onClick} aria-pressed={active} className={baseClasses}>
        {content}
      </button>
    );
  }

  return <div className={baseClasses}>{content}</div>;
}

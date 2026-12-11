import type { JSX } from "react";

import doodleWindowUrl from "../assets/doodle-window.svg";
import { Button } from "./Button";

export interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps): JSX.Element {
  return (
    <div className="ledger-rules-bg flex flex-col items-center justify-center rounded-md border border-border bg-surface px-6 py-8 text-center">
      <img
        src={doodleWindowUrl}
        alt="Barred window with a bird"
        className="mb-4 h-[160px] w-[160px] select-none"
      />
      <h3 className="text-base font-semibold leading-6 text-ink-900">{title}</h3>
      <p className="mt-1 max-w-md text-[15px] leading-6 text-ink-700">{description}</p>
      {actionLabel && onAction ? (
        <div className="mt-4">
          <Button variant="primary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

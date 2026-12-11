import type { JSX } from "react";

export interface SkeletonProps {
  className?: string;
  lines?: number;
}

export function Skeleton({ className = "h-4 w-full", lines = 1 }: SkeletonProps): JSX.Element {
  if (lines <= 1) {
    return <div className={["mukti-skeleton rounded-sm", className].join(" ")} aria-hidden="true" />;
  }

  return (
    <div className="flex flex-col gap-2" aria-hidden="true">
      {Array.from({ length: lines }, (_, index) => (
        <div key={index} className={["mukti-skeleton rounded-sm", className].join(" ")} />
      ))}
    </div>
  );
}

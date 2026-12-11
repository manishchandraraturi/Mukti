import type { JSX, ReactNode } from "react";

export interface CardProps {
  variant?: "default" | "sunk";
  className?: string;
  children: ReactNode;
}

export function Card({ variant = "default", className = "", children }: CardProps): JSX.Element {
  const surfaceClasses =
    variant === "sunk"
      ? "bg-surface-sunk border border-border rounded-md"
      : "bg-surface border border-border rounded-md shadow-1";

  return <div className={[surfaceClasses, "p-5", className].filter(Boolean).join(" ")}>{children}</div>;
}

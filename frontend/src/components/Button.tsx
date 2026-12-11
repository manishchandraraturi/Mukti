import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, JSX, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "default" | "small";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-saffron-500 text-ink-on-accent hover:bg-saffron-600",
  secondary: "bg-surface border border-border-strong text-ink-900 hover:bg-surface-sunk",
  ghost: "bg-transparent text-ink-900 hover:bg-surface-sunk",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  default: "h-10 px-4 text-[15px]",
  small: "h-8 px-3 text-[13px]",
};

export function Button({
  variant = "primary",
  size = "default",
  loading = false,
  disabled = false,
  disabledReason,
  type = "button",
  className = "",
  onClick,
  children,
  ...rest
}: ButtonProps): JSX.Element {
  const isBlocked = disabled || loading;

  return (
    <button
      type={type}
      aria-disabled={isBlocked ? "true" : undefined}
      title={disabled && disabledReason ? disabledReason : rest.title}
      onClick={(event) => {
        if (isBlocked) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
      className={[
        "inline-flex items-center justify-center gap-2 rounded-sm font-semibold",
        "transition-colors duration-[var(--dur-fast)] ease-ledger",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-feedback-focus focus-visible:outline-offset-2",
        isBlocked ? "cursor-not-allowed opacity-50" : "active:translate-y-px",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {loading ? <Loader2 size={16} strokeWidth={1.5} className="animate-spin" aria-hidden="true" /> : null}
      <span>{children}</span>
    </button>
  );
}

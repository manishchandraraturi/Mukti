import { AlertCircle } from "lucide-react";
import { useId, type InputHTMLAttributes, type JSX } from "react";

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  label: string;
  helperText?: string;
  errorText?: string;
  id?: string;
}

export function TextField({
  label,
  helperText,
  errorText,
  id,
  className = "",
  disabled = false,
  ...rest
}: TextFieldProps): JSX.Element {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;
  const hasError = Boolean(errorText);

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-500"
      >
        {label}
      </label>
      <input
        id={inputId}
        disabled={disabled}
        aria-invalid={hasError ? "true" : undefined}
        aria-describedby={hasError ? errorId : helperText ? helperId : undefined}
        className={[
          "h-10 w-full rounded-sm border bg-surface px-3 text-[15px] text-ink-900",
          "transition-colors duration-[var(--dur-fast)] ease-ledger",
          hasError ? "border-feedback-error" : "border-border-strong",
          disabled ? "cursor-not-allowed bg-surface-sunk opacity-60" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...rest}
      />
      {hasError ? (
        <p id={errorId} className="inline-flex items-center gap-1.5 text-[13px] text-feedback-error">
          <AlertCircle size={16} strokeWidth={1.5} aria-hidden="true" />
          <span>{errorText}</span>
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-[13px] text-ink-500">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

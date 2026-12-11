import { useId, type JSX } from "react";

export type TriStateValue = boolean | null;

export interface TriStateProps {
  label: string;
  value: TriStateValue;
  onChange: (next: TriStateValue) => void;
  helperText?: string;
  disabled?: boolean;
}

const OPTIONS: Array<{ label: string; value: TriStateValue }> = [
  { label: "Yes", value: true },
  { label: "No", value: false },
  { label: "Unknown", value: null },
];

export function TriState({
  label,
  value,
  onChange,
  helperText,
  disabled = false,
}: TriStateProps): JSX.Element {
  const groupId = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <span id={groupId} className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={groupId}
        className="inline-flex w-fit rounded-sm border border-border-strong bg-surface p-0.5"
      >
        {OPTIONS.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.label}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onChange(option.value)}
              className={[
                "h-8 rounded-sm px-3 text-[13px] font-semibold",
                "transition-colors duration-[var(--dur-fast)] ease-ledger",
                selected
                  ? "bg-saffron-500 text-ink-on-accent"
                  : "bg-transparent text-ink-700 hover:bg-surface-sunk",
                disabled ? "cursor-not-allowed opacity-50" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {helperText ? <p className="text-[13px] text-ink-500">{helperText}</p> : null}
    </div>
  );
}

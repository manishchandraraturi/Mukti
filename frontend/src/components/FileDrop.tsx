import { AlertCircle, Loader2, Upload } from "lucide-react";
import { useId, useRef, useState, type DragEvent, type JSX } from "react";

export type FileDropState = "idle" | "uploading" | "error" | "disabled";

export interface FileDropProps {
  onFileSelect: (file: File) => void;
  state?: FileDropState;
  progressText?: string;
  errorText?: string;
  maxSizeMb?: number;
}

export function FileDrop({
  onFileSelect,
  state = "idle",
  progressText = "Uploading and reading court order...",
  errorText,
  maxSizeMb = 10,
}: FileDropProps): JSX.Element {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const isDisabled = state === "disabled" || state === "uploading";

  function handleDrop(event: DragEvent<HTMLDivElement>): void {
    event.preventDefault();
    setIsDragOver(false);
    if (isDisabled) {
      return;
    }
    const dropped = event.dataTransfer.files.item(0);
    if (dropped) {
      onFileSelect(dropped);
    }
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        if (!isDisabled) {
          setIsDragOver(true);
        }
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
      className={[
        "flex min-h-[160px] flex-col items-center justify-center rounded-md border-2 border-dashed px-6 py-5 text-center",
        "transition-colors duration-[var(--dur-fast)] ease-ledger",
        isDragOver ? "border-saffron-500 bg-saffron-100" : "border-border-strong bg-paper",
        isDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-surface-sunk",
      ].join(" ")}
      onClick={() => {
        if (!isDisabled) {
          inputRef.current?.click();
        }
      }}
    >
      <input
        id={inputId}
        ref={inputRef}
        type="file"
        accept=".txt,.pdf,.jpg,.jpeg,.png"
        disabled={isDisabled}
        className="sr-only"
        onChange={(event) => {
          const selected = event.target.files?.item(0);
          if (selected) {
            onFileSelect(selected);
          }
        }}
      />

      {state === "uploading" ? (
        <div aria-live="polite" className="flex flex-col items-center gap-2 text-ink-900">
          <Loader2 size={20} strokeWidth={1.5} className="animate-spin" aria-hidden="true" />
          <p className="text-[15px] font-semibold">{progressText}</p>
        </div>
      ) : (
        <>
          <Upload size={20} strokeWidth={1.5} className="text-ink-700" aria-hidden="true" />
          <p className="mt-2 text-[15px] font-semibold text-ink-900">
            Drop a court order here, or click to browse
          </p>
          <p className="mt-1 text-[13px] text-ink-500">
            Accepted: txt, pdf, jpg, png (max {maxSizeMb} MB)
          </p>
        </>
      )}

      {state === "error" && errorText ? (
        <p role="alert" className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-feedback-error">
          <AlertCircle size={16} strokeWidth={1.5} aria-hidden="true" />
          <span>{errorText}</span>
        </p>
      ) : null}
    </div>
  );
}

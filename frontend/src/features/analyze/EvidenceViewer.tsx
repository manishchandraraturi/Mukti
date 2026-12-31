import { AlertCircle } from "lucide-react";
import type { JSX } from "react";

import type { EvidenceSpan, ExtractionResult } from "../../lib/api/types";
import { Card } from "../../components/Card";

export interface EvidenceViewerProps {
  extraction: ExtractionResult;
  activeField: string | null;
}

function renderHighlightedText(text: string, span: EvidenceSpan | null): JSX.Element {
  if (
    !span ||
    span.start < 0 ||
    span.end > text.length ||
    span.start >= span.end
  ) {
    return <span>{text}</span>;
  }

  const before = text.slice(0, span.start);
  const match = text.slice(span.start, span.end);
  const after = text.slice(span.end);

  return (
    <>
      <span>{before}</span>
      <mark className="border-b-2 border-saffron-500 bg-saffron-100 text-ink-900">
        {match}
      </mark>
      <span>{after}</span>
    </>
  );
}

export function EvidenceViewer({
  extraction,
  activeField,
}: EvidenceViewerProps): JSX.Element {
  const activeSpan = activeField ? (extraction.fields[activeField]?.evidence ?? null) : null;
  const ocrLabel = extraction.ocr.status ?? "unknown";
  const ocrBackend = extraction.ocr.backend ? ` (${extraction.ocr.backend})` : "";
  const aiLabel = extraction.ai.status ?? "unknown";
  const aiModel = extraction.ai.model ? ` (${extraction.ai.model})` : "";

  return (
    <Card variant="sunk" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-ink-900">Order Text &amp; Evidence</h2>
        <div className="flex flex-wrap gap-2 font-mono text-xs text-ink-700">
          <span className="rounded-pill border border-border bg-surface px-2 py-0.5">
            OCR: {ocrLabel}
            {ocrBackend}
          </span>
          <span className="rounded-pill border border-border bg-surface px-2 py-0.5">
            AI: {aiLabel}
            {aiModel}
          </span>
        </div>
      </div>

      {extraction.warnings.length > 0 ? (
        <ul className="flex flex-col gap-1.5" role="status">
          {extraction.warnings.map((warning) => (
            <li
              key={warning}
              className="flex items-start gap-2 rounded-sm bg-saffron-100 px-3 py-1.5 text-[13px] text-ink-900"
            >
              <AlertCircle size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{warning}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <p className="text-[13px] text-ink-500">
        {activeField && activeSpan
          ? `Highlighting evidence for ${activeField}.`
          : "Select any field on the right to highlight its source span."}
      </p>

      <pre className="max-h-[460px] overflow-auto whitespace-pre-wrap break-words rounded-sm border border-border bg-paper p-3 font-mono text-[13px] leading-5 text-ink-900">
        {renderHighlightedText(extraction.text, activeSpan)}
      </pre>
    </Card>
  );
}

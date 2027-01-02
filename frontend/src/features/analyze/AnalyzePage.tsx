import { AlertCircle } from "lucide-react";
import { useState, type JSX } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { EligibilityPanel } from "../../components/EligibilityPanel";
import { FileDrop } from "../../components/FileDrop";
import {
  ApiClientError,
  analyzeFile,
  analyzeText,
  calculateEligibility,
  createCase,
} from "../../lib/api/client";
import type {
  CaseInput,
  EligibilityResult,
  ExtractionResult,
  SectionRef,
} from "../../lib/api/types";
import { AnalyzeForm } from "./AnalyzeForm";
import { EvidenceViewer } from "./EvidenceViewer";

function draftFromExtraction(extraction: ExtractionResult): CaseInput {
  const raw = extraction.case_draft;
  const rawSections = Array.isArray(raw.sections) ? raw.sections : [];
  const sections: SectionRef[] = [];
  for (const item of rawSections) {
    if (typeof item === "object" && item !== null) {
      const rec = item as Record<string, unknown>;
      const act = rec.act === "BNS" ? "BNS" : "IPC";
      const section = typeof rec.section === "string" ? rec.section.trim() : "";
      if (section) {
        sections.push({ act, section });
      }
    }
  }
  return {
    case_id: typeof raw.case_id === "string" ? raw.case_id : "",
    accused_alias: typeof raw.accused_alias === "string" ? raw.accused_alias : "",
    court: typeof raw.court === "string" ? raw.court : null,
    fir_number: typeof raw.fir_number === "string" ? raw.fir_number : null,
    sections,
    detention_start_date:
      typeof raw.detention_start_date === "string" ? raw.detention_start_date : "",
    first_time_offender:
      typeof raw.first_time_offender === "boolean" ? raw.first_time_offender : null,
    delay_by_accused_days:
      typeof raw.delay_by_accused_days === "number" ? raw.delay_by_accused_days : 0,
    other_cases_pending:
      typeof raw.other_cases_pending === "boolean" ? raw.other_cases_pending : null,
  };
}

const SAMPLE_ORDER_TEXT = [
  "FICTIONAL SAMPLE COURT ORDER",
  "IN THE COURT OF THE JUDICIAL MAGISTRATE FIRST CLASS, SAMPLE DISTRICT",
  "Bail Application No. BA-479-2026",
  "In re: Accused Sample Alias (fictional)",
  "FIR No. 214/2024, Police Station Sample Nagar",
  "Offence under Section 379 IPC.",
  "The accused was arrested on 10/01/2025 and has remained in judicial custody since.",
  "The accused is a first-time offender with no previous conviction.",
  "No other case is pending against the accused.",
].join("\n");

function formatApiError(err: unknown): string {
  if (err instanceof ApiClientError) {
    if (err.status === 415 || err.code === "UNSUPPORTED_FILE") {
      return `${err.code}: ${err.message} Accepted file types: .txt, .pdf, .jpg, .png.`;
    }
    if (err.status === 422 && /case_id/i.test(err.message)) {
      return `${err.code}: ${err.message} Edit Case ID to use only letters, numbers, dot, dash, or underscore (no /).`;
    }
    return `${err.code}: ${err.message}`;
  }
  if (err instanceof Error) {
    return err.message;
  }
  return "An unexpected error occurred.";
}

export function AnalyzePage(): JSX.Element {
  const navigate = useNavigate();
  const [pastedText, setPastedText] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [extraction, setExtraction] = useState<ExtractionResult | null>(null);
  const [draft, setDraft] = useState<CaseInput | null>(null);
  const [result, setResult] = useState<EligibilityResult | null>(null);
  const [activeField, setActiveField] = useState<string | null>(null);

  async function runAnalyzeText(): Promise<void> {
    if (!pastedText.trim()) {
      setErrorMessage("VALIDATION_ERROR: Paste court order text before analyzing.");
      return;
    }
    setAnalyzing(true);
    setErrorMessage(null);
    try {
      const response = await analyzeText(pastedText);
      setExtraction(response.extraction);
      setDraft(draftFromExtraction(response.extraction));
      setResult(response.preview);
      setActiveField(null);
    } catch (err) {
      setErrorMessage(formatApiError(err));
    } finally {
      setAnalyzing(false);
    }
  }

  async function runAnalyzeFile(file: File): Promise<void> {
    setAnalyzing(true);
    setErrorMessage(null);
    try {
      const response = await analyzeFile(file);
      setExtraction(response.extraction);
      setDraft(draftFromExtraction(response.extraction));
      setResult(response.preview);
      setActiveField(null);
    } catch (err) {
      setErrorMessage(formatApiError(err));
    } finally {
      setAnalyzing(false);
    }
  }

  async function runRecalculate(): Promise<void> {
    if (!draft) {
      return;
    }
    setCalculating(true);
    setErrorMessage(null);
    try {
      const nextResult = await calculateEligibility(draft);
      setResult(nextResult);
    } catch (err) {
      setErrorMessage(formatApiError(err));
    } finally {
      setCalculating(false);
    }
  }

  async function runSave(): Promise<void> {
    if (!draft || !extraction) {
      return;
    }
    setSaving(true);
    setErrorMessage(null);
    try {
      const saved = await createCase(draft, extraction.source_document_id);
      navigate(`/cases/${encodeURIComponent(saved.case_id)}`);
    } catch (err) {
      setErrorMessage(formatApiError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-[30px] font-semibold leading-[38px] text-ink-900">
          New Analysis
        </h1>
        <p className="mt-1 text-[15px] leading-6 text-ink-700">
          Upload a court order (txt, pdf, jpg, png) or paste order text to extract offence sections,
          verify evidence spans, and compute BNSS Section 479 eligibility.
        </p>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-sm border border-feedback-error bg-status-overdue-bg px-4 py-3 text-sm text-feedback-error"
        >
          <AlertCircle size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span className="font-mono">{errorMessage}</span>
        </div>
      ) : null}

      <Card className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
              Upload Document
            </span>
            <FileDrop
              state={analyzing ? "uploading" : "idle"}
              progressText="Reading court order..."
              onFileSelect={(file) => void runAnalyzeFile(file)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="order-text-input"
                className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-500"
              >
                Or Paste Order Text
              </label>
              <Button
                variant="secondary"
                size="small"
                disabled={analyzing}
                onClick={() => {
                  setPastedText(SAMPLE_ORDER_TEXT);
                  setErrorMessage(null);
                }}
              >
                Load sample order
              </Button>
            </div>
            <textarea
              id="order-text-input"
              rows={6}
              value={pastedText}
              disabled={analyzing}
              onChange={(e) => setPastedText(e.target.value)}
              className="min-h-[160px] w-full rounded-sm border border-border-strong bg-paper p-3 font-mono text-[13px] leading-5 text-ink-900"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span aria-live="polite" className="text-sm text-ink-500">
            {analyzing ? "Analyzing order..." : ""}
          </span>
          <Button variant="primary" loading={analyzing} onClick={() => void runAnalyzeText()}>
            Analyze Text
          </Button>
        </div>
      </Card>

      {extraction && draft ? (
        <div className="flex flex-col gap-6">
          {draft.sections.length === 0 ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-sm border border-border-strong bg-saffron-100 px-4 py-3 text-sm text-ink-900"
            >
              <AlertCircle size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-saffron-600" aria-hidden="true" />
              <span>No offence sections found. Is this a court order? Try the sample.</span>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <EvidenceViewer extraction={extraction} activeField={activeField} />
            <AnalyzeForm
              draft={draft}
              fields={extraction.fields}
              activeField={activeField}
              onFocusField={setActiveField}
              onChange={setDraft}
              onRecalculate={() => void runRecalculate()}
              onSave={() => void runSave()}
              calculating={calculating}
              saving={saving}
            />
          </div>

          {result && draft.detention_start_date ? (
            <EligibilityPanel
              detentionStartDate={draft.detention_start_date}
              delayByAccusedDays={draft.delay_by_accused_days}
              result={result}
            />
          ) : (
            <Card variant="sunk">
              <p className="text-sm text-ink-700">
                Add at least one offence section and a valid detention start date, then click
                Recalculate to preview Section 479 eligibility.
              </p>
            </Card>
          )}
        </div>
      ) : null}
    </section>
  );
}

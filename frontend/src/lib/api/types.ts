export type Act = "BNS" | "IPC";

export type Status =
  | "OVERDUE"
  | "DUE_SOON"
  | "NOT_YET"
  | "NEEDS_REVIEW"
  | "NOT_ELIGIBLE";

export type Threshold = "ONE_THIRD" | "ONE_HALF";

export type ReasonCode =
  | "MULTIPLE_OFFENCES_479_2"
  | "OTHER_CASES_PENDING_479_2"
  | "FIRST_TIME_UNKNOWN"
  | "OTHER_CASES_UNKNOWN"
  | "SECTION_UNKNOWN"
  | "SECTION_UNVERIFIED"
  | "LIFE_OR_DEATH_OFFENCE"
  | "EXCEEDS_MAX_TERM";

export interface SectionRef {
  act: Act;
  section: string;
}

export interface CaseInput {
  case_id: string;
  accused_alias: string;
  court: string | null;
  fir_number: string | null;
  sections: SectionRef[];
  detention_start_date: string;
  first_time_offender: boolean | null;
  delay_by_accused_days: number;
  other_cases_pending: boolean | null;
}

export interface Reason {
  code: ReasonCode;
  message: string;
}

export interface WorkingStep {
  step: number;
  text: string;
}

export interface EligibilityResult {
  status: Status;
  provisional: boolean;
  threshold: Threshold | null;
  max_punishment_label: string | null;
  max_punishment_days: number | null;
  one_third_date: string | null;
  one_half_date: string | null;
  eligible_date: string | null;
  max_term_end_date: string | null;
  days_in_custody: number;
  days_overdue: number | null;
  reasons: Reason[];
  legal_notes: string[];
  working: WorkingStep[];
  engine_version: string;
  as_of_date: string;
}

export interface EvidenceSpan {
  start: number;
  end: number;
  text: string;
}

export type FieldSource = "regex" | "llm" | "merged" | "default" | "missing";

export interface ExtractedField {
  value: unknown;
  confidence: number;
  source: FieldSource;
  evidence: EvidenceSpan | null;
}

export interface ExtractionResult {
  fields: Record<string, ExtractedField>;
  case_draft: Record<string, unknown>;
  text: string;
  source_document_id: string | null;
  ocr: {
    backend?: string | null;
    status?: string;
  };
  ai: {
    status?: string;
    model?: string | null;
  };
  warnings: string[];
}

export interface AnalyzeResponse {
  extraction: ExtractionResult;
  preview: EligibilityResult | null;
}

export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    details: Record<string, unknown>;
  };
}

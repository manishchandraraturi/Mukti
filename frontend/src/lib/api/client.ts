import { buildApiUrl } from "./health";
import type {
  AnalyzeResponse,
  ApiErrorEnvelope,
  CaseInput,
  EligibilityResult,
} from "./types";

const PASSCODE_STORAGE_KEY = "mukti.access_passcode";

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: Record<string, unknown>;

  constructor(
    status: number,
    code: string,
    message: string,
    details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function readPasscodeHeader(): Record<string, string> {
  try {
    const passcode = window.sessionStorage.getItem(PASSCODE_STORAGE_KEY);
    if (passcode && passcode.trim()) {
      return { "X-Access-Passcode": passcode.trim() };
    }
  } catch {
    return {};
  }
  return {};
}

function isErrorEnvelope(value: unknown): value is ApiErrorEnvelope {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const errorObj = (value as Record<string, unknown>).error;
  if (typeof errorObj !== "object" || errorObj === null) {
    return false;
  }
  const errRecord = errorObj as Record<string, unknown>;
  return typeof errRecord.code === "string" && typeof errRecord.message === "string";
}

async function parseJsonOrThrow<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      throw new ApiClientError(
        response.status,
        "INTERNAL",
        `Request failed with status ${response.status}.`,
      );
    }
    if (isErrorEnvelope(payload)) {
      throw new ApiClientError(
        response.status,
        payload.error.code,
        payload.error.message,
        payload.error.details ?? {},
      );
    }
    throw new ApiClientError(
      response.status,
      "INTERNAL",
      `Request failed with status ${response.status}.`,
    );
  }

  return (await response.json()) as T;
}

export async function analyzeFile(file: File): Promise<AnalyzeResponse> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(buildApiUrl("/api/analyze"), {
    method: "POST",
    headers: {
      Accept: "application/json",
      ...readPasscodeHeader(),
    },
    body: formData,
  });
  return parseJsonOrThrow<AnalyzeResponse>(response);
}

export async function analyzeText(text: string): Promise<AnalyzeResponse> {
  const response = await fetch(buildApiUrl("/api/analyze"), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...readPasscodeHeader(),
    },
    body: JSON.stringify({ text }),
  });
  return parseJsonOrThrow<AnalyzeResponse>(response);
}

export async function calculateEligibility(input: CaseInput): Promise<EligibilityResult> {
  const response = await fetch(buildApiUrl("/api/calculate"), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...readPasscodeHeader(),
    },
    body: JSON.stringify(input),
  });
  return parseJsonOrThrow<EligibilityResult>(response);
}

interface CaseViewPayload {
  case?: {
    case_id?: string;
  };
}

export async function createCase(
  input: CaseInput,
  sourceDocumentId: string | null = null,
): Promise<{ case_id: string }> {
  const response = await fetch(buildApiUrl("/api/cases"), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...readPasscodeHeader(),
    },
    body: JSON.stringify({ input, source_document_id: sourceDocumentId }),
  });
  const payload = await parseJsonOrThrow<CaseViewPayload>(response);
  const savedCaseId = payload.case?.case_id ?? input.case_id;
  return { case_id: savedCaseId };
}

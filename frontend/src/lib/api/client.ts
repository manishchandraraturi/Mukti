import { buildApiUrl } from "./health";
import type {
  AnalyzeResponse,
  ApiErrorEnvelope,
  AuditListResponse,
  CaseInput,
  CaseListResponse,
  CaseView,
  EligibilityResult,
  EvaluationResponse,
  PatchCaseRequest,
  SectionItem,
  StatsResponse,
  Status,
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

async function ensureOk(response: Response): Promise<void> {
  if (response.ok) {
    return;
  }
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

export async function getStats(): Promise<StatsResponse> {
  const response = await fetch(buildApiUrl("/api/stats"), {
    headers: {
      Accept: "application/json",
      ...readPasscodeHeader(),
    },
  });
  return parseJsonOrThrow<StatsResponse>(response);
}

export async function listCases(params?: {
  status?: Status;
  q?: string;
  sort?: "days_overdue_desc" | "days_overdue_asc";
}): Promise<CaseListResponse> {
  const search = new URLSearchParams();
  if (params?.status) {
    search.set("status", params.status);
  }
  if (params?.q && params.q.trim()) {
    search.set("q", params.q.trim());
  }
  if (params?.sort) {
    search.set("sort", params.sort);
  }
  const query = search.toString();
  const path = query ? `/api/cases?${query}` : "/api/cases";
  const response = await fetch(buildApiUrl(path), {
    headers: {
      Accept: "application/json",
      ...readPasscodeHeader(),
    },
  });
  return parseJsonOrThrow<CaseListResponse>(response);
}

export async function getCase(caseId: string): Promise<CaseView> {
  const response = await fetch(buildApiUrl(`/api/cases/${encodeURIComponent(caseId)}`), {
    headers: {
      Accept: "application/json",
      ...readPasscodeHeader(),
    },
  });
  return parseJsonOrThrow<CaseView>(response);
}

export async function updateCase(
  caseId: string,
  patch: PatchCaseRequest,
): Promise<CaseView> {
  const response = await fetch(buildApiUrl(`/api/cases/${encodeURIComponent(caseId)}`), {
    method: "PATCH",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...readPasscodeHeader(),
    },
    body: JSON.stringify(patch),
  });
  return parseJsonOrThrow<CaseView>(response);
}

export async function deleteDemoCase(caseId: string): Promise<void> {
  const response = await fetch(buildApiUrl(`/api/cases/${encodeURIComponent(caseId)}`), {
    method: "DELETE",
    headers: {
      Accept: "application/json",
      ...readPasscodeHeader(),
    },
  });
  await ensureOk(response);
}

export async function listCaseAudit(caseId: string): Promise<AuditListResponse> {
  const response = await fetch(
    buildApiUrl(`/api/cases/${encodeURIComponent(caseId)}/audit`),
    {
      headers: {
        Accept: "application/json",
        ...readPasscodeHeader(),
      },
    },
  );
  return parseJsonOrThrow<AuditListResponse>(response);
}

export async function downloadApplicationPdf(caseId: string): Promise<Blob> {
  const response = await fetch(
    buildApiUrl(`/api/cases/${encodeURIComponent(caseId)}/application.pdf`),
    {
      headers: {
        Accept: "application/pdf",
        ...readPasscodeHeader(),
      },
    },
  );
  await ensureOk(response);
  return response.blob();
}

export async function listSections(): Promise<SectionItem[]> {
  const response = await fetch(buildApiUrl("/api/sections"), {
    headers: {
      Accept: "application/json",
      ...readPasscodeHeader(),
    },
  });
  return parseJsonOrThrow<SectionItem[]>(response);
}

export async function getEvaluation(): Promise<EvaluationResponse> {
  const response = await fetch(buildApiUrl("/api/evaluation"), {
    headers: {
      Accept: "application/json",
      ...readPasscodeHeader(),
    },
  });
  return parseJsonOrThrow<EvaluationResponse>(response);
}

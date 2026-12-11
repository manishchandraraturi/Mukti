export type EngineStatus = "ok" | "unreachable";
export type AiStatus = "ok" | "not_configured" | "disabled" | "unreachable";
export type OcrStatus = "ok" | "not_configured" | "unreachable";
export type DbStatus = "ok" | "error" | "unreachable";

export interface HealthResponse {
  engine: { status: EngineStatus; version: string };
  ai: { status: AiStatus; model: string | null };
  ocr: { status: OcrStatus; backend: string | null };
  db: { status: DbStatus };
  demo_mode: boolean;
}

const UNREACHABLE_HEALTH: HealthResponse = {
  engine: { status: "unreachable", version: "v1.0" },
  ai: { status: "unreachable", model: null },
  ocr: { status: "unreachable", backend: null },
  db: { status: "unreachable" },
  demo_mode: false,
};

export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL ?? "";
  return raw.trim().replace(/\/+$/, "");
}

export function buildApiUrl(path: string): string {
  const base = getApiBaseUrl();
  return base ? `${base}${path}` : path;
}

function isHealthResponse(value: unknown): value is HealthResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.engine === "object" &&
    record.engine !== null &&
    typeof record.ai === "object" &&
    record.ai !== null &&
    typeof record.ocr === "object" &&
    record.ocr !== null &&
    typeof record.db === "object" &&
    record.db !== null &&
    typeof record.demo_mode === "boolean"
  );
}

export async function fetchHealth(signal?: AbortSignal): Promise<HealthResponse> {
  try {
    const response = await fetch(buildApiUrl("/api/health"), {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    });
    if (!response.ok) {
      return UNREACHABLE_HEALTH;
    }
    const payload: unknown = await response.json();
    if (!isHealthResponse(payload)) {
      return UNREACHABLE_HEALTH;
    }
    return payload;
  } catch {
    return UNREACHABLE_HEALTH;
  }
}

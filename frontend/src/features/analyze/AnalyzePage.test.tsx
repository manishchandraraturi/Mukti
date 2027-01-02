import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { AnalyzeResponse, EligibilityResult } from "../../lib/api/types";
import { AnalyzePage } from "./AnalyzePage";

const ORDER_TEXT =
  "FICTIONAL SAMPLE\nBail Application No. BA-101/2026\nArrested on 10/01/2025 u/s 379 IPC.";

const ANALYZE_RESPONSE: AnalyzeResponse = {
  extraction: {
    fields: {
      case_id: {
        value: "BA-101/2026",
        confidence: 0.9,
        source: "regex",
        evidence: { start: 38, end: 49, text: "BA-101/2026" },
      },
      sections: {
        value: [{ act: "IPC", section: "379" }],
        confidence: 0.9,
        source: "regex",
        evidence: { start: 74, end: 85, text: "u/s 379 IPC" },
      },
      detention_start_date: {
        value: "2025-01-10",
        confidence: 0.9,
        source: "regex",
        evidence: { start: 62, end: 72, text: "10/01/2025" },
      },
    },
    case_draft: {
      case_id: "BA-101/2026",
      accused_alias: "Accused A (fictional)",
      court: null,
      fir_number: null,
      sections: [{ act: "IPC", section: "379" }],
      detention_start_date: "2025-01-10",
      first_time_offender: true,
      delay_by_accused_days: 0,
      other_cases_pending: false,
    },
    text: ORDER_TEXT,
    source_document_id: null,
    ocr: { backend: null, status: "not_needed" },
    ai: { status: "disabled", model: null },
    warnings: [],
  },
  preview: {
    status: "OVERDUE",
    provisional: false,
    threshold: "ONE_THIRD",
    max_punishment_label: "3 years",
    max_punishment_days: 1095,
    one_third_date: "2026-01-10",
    one_half_date: "2026-07-12",
    eligible_date: "2026-01-10",
    max_term_end_date: "2028-01-10",
    days_in_custody: 720,
    days_overdue: 355,
    reasons: [],
    legal_notes: ["Eligibility means eligible for consideration."],
    working: [{ step: 1, text: "Detention started on 2025-01-10." }],
    engine_version: "mukti-rules-1.0.0",
    as_of_date: "2026-12-31",
  },
};

const RECALC_RESPONSE: EligibilityResult = {
  ...ANALYZE_RESPONSE.preview!,
  status: "DUE_SOON",
  days_overdue: -10,
  working: [{ step: 1, text: "Recalculated with delay days." }],
};

function stubFetch(handler: (url: string, init?: RequestInit) => Response | Promise<Response>): void {
  vi.stubGlobal("fetch", vi.fn(handler));
}

describe("AnalyzePage", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("analyzes pasted text, highlights evidence, and recalculates via POST /api/calculate", async () => {
    stubFetch(async (url) => {
      if (url.endsWith("/api/analyze")) {
        return new Response(JSON.stringify(ANALYZE_RESPONSE), { status: 200 });
      }
      if (url.endsWith("/api/calculate")) {
        return new Response(JSON.stringify(RECALC_RESPONSE), { status: 200 });
      }
      return new Response("{}", { status: 404 });
    });

    render(
      <MemoryRouter>
        <AnalyzePage />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText("Or Paste Order Text"), {
      target: { value: ORDER_TEXT },
    });
    fireEvent.click(screen.getByRole("button", { name: "Analyze Text" }));

    await waitFor(() => {
      expect(screen.getByDisplayValue("BA-101/2026")).toBeInTheDocument();
      expect(screen.getByText("Overdue")).toBeInTheDocument();
      expect(screen.getByText("Detention started on 2025-01-10.")).toBeInTheDocument();
    });

    expect(screen.getAllByText(/High 90% · regex/).length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText("Allowed: letters, numbers, dot, dash, underscore (max 64 chars, no /)"),
    ).toBeInTheDocument();

    fireEvent.focus(screen.getByDisplayValue("BA-101/2026"));
    expect(screen.getByText("Highlighting evidence for case_id.")).toBeInTheDocument();
    const mark = document.querySelector("mark");
    expect(mark?.textContent).toBe("BA-101/2026");

    fireEvent.change(screen.getByLabelText("Delay by Accused (days)"), {
      target: { value: "365" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Recalculate" }));

    await waitFor(() => {
      expect(screen.getByText("Due soon")).toBeInTheDocument();
      expect(screen.getByText("Recalculated with delay days.")).toBeInTheDocument();
    });
  });

  it("displays API error code and message on 415 UNSUPPORTED_FILE", async () => {
    stubFetch(async () => {
      return new Response(
        JSON.stringify({
          error: {
            code: "UNSUPPORTED_FILE",
            message: "Binary file is not supported.",
            details: {},
          },
        }),
        { status: 415 },
      );
    });

    render(
      <MemoryRouter>
        <AnalyzePage />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText("Or Paste Order Text"), {
      target: { value: "invalid binary payload" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Analyze Text" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "UNSUPPORTED_FILE: Binary file is not supported. Accepted file types: .txt, .pdf, .jpg, .png.",
      );
    });
  });

  it("loads fictional sample order text when Load sample order is clicked", () => {
    render(
      <MemoryRouter>
        <AnalyzePage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Load sample order" }));
    const textarea = screen.getByLabelText("Or Paste Order Text") as HTMLTextAreaElement;
    expect(textarea.value).toContain("FICTIONAL SAMPLE COURT ORDER");
    expect(textarea.value).toContain("Section 379 IPC");
    expect(textarea.value).toContain("first-time offender");
  });

  it("shows guidance message when zero offence sections are returned", async () => {
    stubFetch(async () => {
      return new Response(
        JSON.stringify({
          extraction: {
            fields: {},
            case_draft: { sections: [] },
            text: "Random unrelated note.",
            source_document_id: null,
            ocr: { backend: null, status: "not_needed" },
            ai: { status: "disabled", model: null },
            warnings: [],
          },
          preview: null,
        }),
        { status: 200 },
      );
    });

    render(
      <MemoryRouter>
        <AnalyzePage />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText("Or Paste Order Text"), {
      target: { value: "Random unrelated note." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Analyze Text" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "No offence sections found. Is this a court order? Try the sample.",
      );
    });
  });
});

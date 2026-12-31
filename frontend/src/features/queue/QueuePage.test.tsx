import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { QueuePage } from "./QueuePage";

function buildCaseView(params: {
  caseId: string;
  alias: string;
  status: "OVERDUE" | "DUE_SOON" | "NOT_YET" | "NEEDS_REVIEW" | "NOT_ELIGIBLE";
  daysOverdue: number | null;
  eligibleDate: string | null;
  isDemo?: boolean;
}) {
  return {
    case: {
      id: `id-${params.caseId}`,
      case_id: params.caseId,
      accused_alias: params.alias,
      court: "Sessions Court (fictional)",
      fir_number: "FIR 12/2024",
      sections: [{ act: "IPC", section: "379" }],
      detention_start_date: "2024-01-01",
      first_time_offender: true,
      delay_by_accused_days: 0,
      other_cases_pending: false,
      is_demo: params.isDemo ?? true,
      source_document_id: null,
      reviewed: false,
      created_at: "2026-12-01T00:00:00Z",
      updated_at: "2026-12-01T00:00:00Z",
    },
    result: {
      status: params.status,
      provisional: params.status === "NEEDS_REVIEW",
      threshold: "ONE_THIRD",
      max_punishment_label: "3 years",
      max_punishment_days: 1095,
      one_third_date: "2025-01-01",
      one_half_date: "2025-07-01",
      eligible_date: params.eligibleDate,
      max_term_end_date: "2027-01-01",
      days_in_custody: 700,
      days_overdue: params.daysOverdue,
      reasons: [],
      legal_notes: [],
      working: [{ step: 1, text: "Computed from fictional test fixture." }],
      engine_version: "mukti-rules-1.0.0",
      as_of_date: "2026-12-31",
    },
  };
}

describe("QueuePage", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders KPI tiles, preserves API rank order, and filters by status", async () => {
    const overdueFirst = buildCaseView({
      caseId: "DEMO-001",
      alias: "Accused Alpha",
      status: "OVERDUE",
      daysOverdue: 180,
      eligibleDate: "2026-07-04",
    });
    const overdueSecond = buildCaseView({
      caseId: "DEMO-002",
      alias: "Accused Beta",
      status: "OVERDUE",
      daysOverdue: 45,
      eligibleDate: "2026-11-16",
    });
    const needsReview = buildCaseView({
      caseId: "DEMO-003",
      alias: "Accused Gamma",
      status: "NEEDS_REVIEW",
      daysOverdue: null,
      eligibleDate: null,
    });

    const stubFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/stats")) {
        return {
          ok: true,
          json: async () => ({
            total: 3,
            overdue: 2,
            due_soon: 0,
            needs_review: 1,
            not_yet: 0,
            not_eligible: 0,
            as_of_date: "2026-12-31",
          }),
        };
      }
      if (url.includes("status=NEEDS_REVIEW")) {
        return {
          ok: true,
          json: async () => ({ items: [needsReview], count: 1 }),
        };
      }
      return {
        ok: true,
        json: async () => ({ items: [overdueFirst, overdueSecond, needsReview], count: 3 }),
      };
    });
    vi.stubGlobal("fetch", stubFetch);

    render(
      <MemoryRouter>
        <QueuePage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getAllByText("DEMO-001").length).toBeGreaterThan(0);
    });

    const tableRows = screen.getAllByRole("row").slice(1);
    expect(tableRows).toHaveLength(3);
    expect(tableRows[0]).toHaveTextContent("DEMO-001");
    expect(tableRows[1]).toHaveTextContent("DEMO-002");
    expect(tableRows[2]).toHaveTextContent("DEMO-003");
    expect(screen.getByRole("button", { name: /Total cases/i })).toHaveTextContent("3");
    expect(screen.getAllByRole("button", { name: /Overdue/i })[0]).toHaveTextContent("2");

    fireEvent.click(screen.getByRole("button", { name: "Needs review" }));
    await waitFor(() => {
      expect(screen.getAllByRole("row").slice(1)).toHaveLength(1);
    });
    expect(screen.getAllByRole("row")[1]).toHaveTextContent("DEMO-003");
  });

  it("renders barred-window empty state when queue returns zero cases", async () => {
    const stubFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/stats")) {
        return {
          ok: true,
          json: async () => ({
            total: 0,
            overdue: 0,
            due_soon: 0,
            needs_review: 0,
            not_yet: 0,
            not_eligible: 0,
            as_of_date: "2026-12-31",
          }),
        };
      }
      return {
        ok: true,
        json: async () => ({ items: [], count: 0 }),
      };
    });
    vi.stubGlobal("fetch", stubFetch);

    render(
      <MemoryRouter>
        <QueuePage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText("No cases loaded in the review queue")).toBeInTheDocument();
    });
    expect(screen.getByRole("img", { name: "Barred window with a bird" })).toBeInTheDocument();
  });
});

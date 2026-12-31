import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CaseDetailPage } from "./CaseDetailPage";

function buildDetailView(status: "OVERDUE" | "NOT_ELIGIBLE", delayDays = 0) {
  return {
    case: {
      id: "row-1",
      case_id: "DEMO-001",
      accused_alias: "Accused Alpha",
      court: "Sessions Court (fictional)",
      fir_number: "FIR 99/2024",
      sections: [{ act: "IPC", section: status === "NOT_ELIGIBLE" ? "302" : "379" }],
      detention_start_date: "2024-01-15",
      first_time_offender: true,
      delay_by_accused_days: delayDays,
      other_cases_pending: false,
      is_demo: true,
      source_document_id: null,
      reviewed: false,
      created_at: "2026-12-01T00:00:00Z",
      updated_at: "2026-12-01T00:00:00Z",
    },
    result: {
      status,
      provisional: false,
      threshold: status === "NOT_ELIGIBLE" ? null : "ONE_THIRD",
      max_punishment_label: status === "NOT_ELIGIBLE" ? "Death or life imprisonment" : "3 years",
      max_punishment_days: status === "NOT_ELIGIBLE" ? null : 1095,
      one_third_date: status === "NOT_ELIGIBLE" ? null : "2025-01-14",
      one_half_date: status === "NOT_ELIGIBLE" ? null : "2025-07-16",
      eligible_date: status === "NOT_ELIGIBLE" ? null : "2025-01-14",
      max_term_end_date: status === "NOT_ELIGIBLE" ? null : "2027-01-14",
      days_in_custody: 716,
      days_overdue: status === "NOT_ELIGIBLE" ? null : 351,
      reasons:
        status === "NOT_ELIGIBLE"
          ? [{ code: "LIFE_OR_DEATH_OFFENCE", message: "Section carries death or life imprisonment." }]
          : [],
      legal_notes: ["Decision-support output only."],
      working: [{ step: 1, text: "Loaded fictional case fixture for verification." }],
      engine_version: "mukti-rules-1.0.0",
      as_of_date: "2026-12-31",
    },
  };
}

function renderWithRoute(caseId: string) {
  return render(
    <MemoryRouter initialEntries={[`/cases/${caseId}`]}>
      <Routes>
        <Route path="/cases/:caseId" element={<CaseDetailPage />} />
        <Route path="/" element={<div>Queue Home</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("CaseDetailPage", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders timeline, working steps, audit log, enables PDF for OVERDUE, and recalculates on PATCH", async () => {
    let currentView = buildDetailView("OVERDUE", 0);
    const stubFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith("/audit")) {
        return {
          ok: true,
          json: async () => ({
            items: [
              {
                id: 1,
                event: "CALCULATED",
                actor: "system",
                engine_version: "mukti-rules-1.0.0",
                as_of_date: "2026-12-31",
                created_at: "2026-12-31T10:00:00Z",
                payload: { status: currentView.result.status },
              },
            ],
          }),
        };
      }
      if (init?.method === "PATCH") {
        currentView = buildDetailView("OVERDUE", 30);
        return { ok: true, json: async () => currentView };
      }
      return { ok: true, json: async () => currentView };
    });
    vi.stubGlobal("fetch", stubFetch);

    renderWithRoute("DEMO-001");

    await waitFor(() => {
      expect(screen.getByText("Accused Alpha")).toBeInTheDocument();
    });

    expect(screen.getByRole("img", { name: /Day 716 of/i })).toBeInTheDocument();
    expect(screen.getByText("Loaded fictional case fixture for verification.")).toBeInTheDocument();
    expect(screen.getByText("CALCULATED")).toBeInTheDocument();

    const pdfBtn = screen.getByRole("button", { name: /Download Draft Section 479\(3\) PDF/i });
    expect(pdfBtn).not.toHaveAttribute("aria-disabled", "true");

    fireEvent.click(screen.getByRole("button", { name: /Edit Case Inputs/i }));
    fireEvent.change(screen.getByLabelText("Delay by accused (days)"), {
      target: { value: "30" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Save & recalculate/i }));

    await waitFor(() => {
      expect(screen.getByText("30 days")).toBeInTheDocument();
    });
  });

  it("disables PDF download with reason for NOT_ELIGIBLE cases", async () => {
    const stubFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/audit")) {
        return { ok: true, json: async () => ({ items: [] }) };
      }
      return { ok: true, json: async () => buildDetailView("NOT_ELIGIBLE") };
    });
    vi.stubGlobal("fetch", stubFetch);

    renderWithRoute("DEMO-001");

    await waitFor(() => {
      expect(screen.getByText("Accused Alpha")).toBeInTheDocument();
    });

    const pdfBtn = screen.getByRole("button", { name: /Download Draft Section 479\(3\) PDF/i });
    expect(pdfBtn).toHaveAttribute("aria-disabled", "true");
    expect(pdfBtn).toHaveAttribute(
      "title",
      "Draft application is only available for OVERDUE or NEEDS_REVIEW cases",
    );
  });
});

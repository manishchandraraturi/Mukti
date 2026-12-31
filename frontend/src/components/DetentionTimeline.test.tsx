import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { EligibilityResult } from "../lib/api/types";
import { DetentionTimeline } from "./DetentionTimeline";

function makeResult(overrides: Partial<EligibilityResult> = {}): EligibilityResult {
  return {
    status: "OVERDUE",
    provisional: false,
    threshold: "ONE_THIRD",
    max_punishment_label: "3 years",
    max_punishment_days: 1095,
    one_third_date: "2027-01-10",
    one_half_date: "2027-07-12",
    eligible_date: "2027-02-24",
    max_term_end_date: "2029-02-23",
    days_in_custody: 450,
    days_overdue: 20,
    reasons: [],
    legal_notes: [],
    working: [],
    engine_version: "mukti-rules-1.0.0",
    as_of_date: "2027-03-16",
    ...overrides,
  };
}

describe("DetentionTimeline", () => {
  it("renders standard OVERDUE timeline with delay segment and threshold labels", () => {
    const { container } = render(
      <DetentionTimeline
        detentionStartDate="2026-01-10"
        delayByAccusedDays={45}
        result={makeResult()}
      />,
    );

    const svg = screen.getByRole("img");
    expect(svg.getAttribute("aria-label")).toContain("Includes 45 accused-delay days.");
    expect(container.querySelector("pattern#mukti-delay-hatch")).not.toBeNull();
    expect(screen.getByText("1/3")).toBeInTheDocument();
    expect(screen.getByText("1/2")).toBeInTheDocument();
  });

  it("renders dashed provisional styling for NEEDS_REVIEW", () => {
    const { container } = render(
      <DetentionTimeline
        detentionStartDate="2026-01-10"
        delayByAccusedDays={0}
        result={makeResult({
          status: "NEEDS_REVIEW",
          provisional: true,
          threshold: null,
          reasons: [{ code: "FIRST_TIME_UNKNOWN", message: "First-time status is unknown." }],
        })}
      />,
    );

    const dashed = container.querySelector('rect[stroke-dasharray="5 3"]');
    expect(dashed).not.toBeNull();
  });

  it("renders graceful message for NOT_ELIGIBLE without threshold ticks", () => {
    render(
      <DetentionTimeline
        detentionStartDate="2025-01-10"
        delayByAccusedDays={0}
        result={makeResult({
          status: "NOT_ELIGIBLE",
          provisional: false,
          threshold: null,
          max_punishment_label: null,
          max_punishment_days: null,
          one_third_date: null,
          one_half_date: null,
          eligible_date: null,
          max_term_end_date: null,
          days_overdue: null,
        })}
      />,
    );

    expect(
      screen.getByText("Not eligible under Section 479(1) — no threshold ruler applies"),
    ).toBeInTheDocument();
    expect(screen.queryByText("1/3")).not.toBeInTheDocument();
  });

  it("highlights EXCEEDS_MAX_TERM with Past maximum term label", () => {
    render(
      <DetentionTimeline
        detentionStartDate="2026-11-01"
        delayByAccusedDays={0}
        result={makeResult({
          status: "OVERDUE",
          max_punishment_label: "1 month",
          max_punishment_days: 30,
          days_in_custody: 45,
          days_overdue: 30,
          reasons: [{ code: "EXCEEDS_MAX_TERM", message: "Custody exceeds maximum term." }],
        })}
      />,
    );

    expect(screen.getByText("Past maximum term")).toBeInTheDocument();
  });
});

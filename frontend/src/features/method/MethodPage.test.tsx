import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MethodPage } from "./MethodPage";

describe("MethodPage", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders law rules, live sections table, and honest empty evaluation state", async () => {
    const stubFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/sections")) {
        return {
          ok: true,
          json: async () => [
            {
              act: "IPC",
              section: "379",
              title: "Punishment for theft",
              max_term_label: "3 years",
              life_or_death_option: false,
              verified: false,
              source_url: "https://www.indiacode.nic.in/",
            },
          ],
        };
      }
      return { ok: true, json: async () => ({ available: false }) };
    });
    vi.stubGlobal("fetch", stubFetch);

    render(
      <MemoryRouter>
        <MethodPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText("Punishment for theft")).toBeInTheDocument();
    });

    expect(screen.getByText(/General threshold — one-half/i)).toBeInTheDocument();
    expect(screen.getByText("Unverified")).toBeInTheDocument();
    const sourceLink = screen.getByRole("link", { name: "Source" });
    expect(sourceLink).toHaveAttribute("href", "https://www.indiacode.nic.in/");
    expect(sourceLink).toHaveAttribute("target", "_blank");
    expect(sourceLink).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByText("No evaluation run recorded yet")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Barred window with a bird" })).toBeInTheDocument();
  });

  it("renders evaluation metric tables when evaluation data is available", async () => {
    const stubFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/sections")) {
        return { ok: true, json: async () => [] };
      }
      return {
        ok: true,
        json: async () => ({
          available: true,
          engine_version: "mukti-rules-1.0.0",
          overall: { accuracy: 0.9, cases: 10 },
          ablation: {
            regex_only: { exact_match: 0.7 },
            ai_assisted: { exact_match: 0.9 },
          },
          failures: [{ case_id: "EVAL-01", field: "sections" }],
        }),
      };
    });
    vi.stubGlobal("fetch", stubFetch);

    render(
      <MemoryRouter>
        <MethodPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText("Overall metrics")).toBeInTheDocument();
    });

    expect(screen.getByText("Ablation (regex vs AI-assisted)")).toBeInTheDocument();
    expect(screen.getAllByText("0.900")).toHaveLength(2);
    expect(screen.getByText("EVAL-01")).toBeInTheDocument();
  });
});

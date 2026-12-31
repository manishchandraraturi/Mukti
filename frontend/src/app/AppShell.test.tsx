import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AppRoutes } from "./AppRoutes";

function stubHealthResponse(overrides: Partial<{
  aiStatus: "ok" | "not_configured" | "disabled";
  ocrStatus: "ok" | "not_configured";
  demoMode: boolean;
}> = {}): void {
  const { aiStatus = "not_configured", ocrStatus = "ok", demoMode = true } = overrides;
  vi.stubGlobal(
    "fetch",
    vi.fn().mockImplementation(async (input: RequestInfo | URL) => {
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
      if (url.includes("/api/cases")) {
        return { ok: true, json: async () => ({ items: [], count: 0 }) };
      }
      if (url.includes("/api/sections")) {
        return { ok: true, json: async () => [] };
      }
      if (url.includes("/api/evaluation")) {
        return { ok: true, json: async () => ({ available: false }) };
      }
      return {
        ok: true,
        json: async () => ({
          engine: { status: "ok", version: "mukti-rules-1.0.0" },
          ai: { status: aiStatus, model: aiStatus === "ok" ? "gemini-2.5-flash" : null },
          ocr: { status: ocrStatus, backend: ocrStatus === "ok" ? "tesseract" : null },
          db: { status: "ok" },
          demo_mode: demoMode,
        }),
      };
    }),
  );
}

describe("AppShell", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders landmarks, demo chip, banner, and live footer health chips", async () => {
    stubHealthResponse({ aiStatus: "not_configured", ocrStatus: "ok", demoMode: true });

    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(
      screen.getByText("Decision-support tool. Fictional sample data. A human decides."),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Demo mode")).toBeInTheDocument();
      expect(screen.getByText("Engine: ok")).toBeInTheDocument();
      expect(screen.getByText("AI: not_configured")).toBeInTheDocument();
      expect(screen.getByText("OCR: ok")).toBeInTheDocument();
    });

    await waitFor(() => {
      const doodleImg = screen.getByRole("img", { name: "Barred window with a bird" });
      expect(doodleImg).toHaveAttribute("src", expect.stringMatching(/doodle-window|data:image\/svg\+xml/));
    });
  });

  it("hides demo chip when demo_mode is false and shows unreachable on fetch failure", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network offline")));

    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText("Engine: unreachable")).toBeInTheDocument();
      expect(screen.getByText("AI: unreachable")).toBeInTheDocument();
      expect(screen.getByText("OCR: unreachable")).toBeInTheDocument();
    });
    expect(screen.queryByText("Demo mode")).not.toBeInTheDocument();
  });

  it("navigates across Review Queue, New Analysis, Method, and 404 routes", async () => {
    stubHealthResponse({ aiStatus: "ok", ocrStatus: "not_configured", demoMode: false });

    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Review Queue" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: "New Analysis" }));
    expect(screen.getByRole("heading", { name: "New Analysis" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: "Method" }));
    expect(screen.getByRole("heading", { name: "Method & Evidence" })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("AI: ok")).toBeInTheDocument();
      expect(screen.getByText("OCR: not_configured")).toBeInTheDocument();
    });
  });

  it("dismisses the decision-support banner for the session", () => {
    stubHealthResponse();

    render(
      <MemoryRouter initialEntries={["/unknown-route"]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Page Not Found" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Barred window with a bird" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Dismiss banner" }));
    expect(
      screen.queryByText("Decision-support tool. Fictional sample data. A human decides."),
    ).not.toBeInTheDocument();
    expect(window.sessionStorage.getItem("mukti.banner.dismissed")).toBe("1");
  });
});

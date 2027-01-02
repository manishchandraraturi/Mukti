import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { STORY_FOOTER_NOTE, STORY_SCENES } from "../../assets/story/scenes";
import { StoryPage } from "./StoryPage";

describe("StoryPage", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders all 6 scenes with exact headings, footer note, and CTA links", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          engine: { status: "ok", version: "mukti-rules-1.0.0" },
          ai: { status: "not_configured", model: null },
          ocr: { status: "not_configured", backend: null },
          db: { status: "ok" },
          demo_mode: true,
        }),
      }),
    );

    render(
      <MemoryRouter initialEntries={["/story"]}>
        <StoryPage />
      </MemoryRouter>,
    );

    for (const scene of STORY_SCENES) {
      expect(
        screen.getByRole("heading", { name: scene.heading, hidden: true }),
      ).toBeInTheDocument();
      expect(screen.getByText(scene.kicker)).toBeInTheDocument();
    }

    expect(screen.getByText(STORY_FOOTER_NOTE)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open the tool", hidden: true })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "See the method", hidden: true })).toHaveAttribute("href", "/method");
    expect(screen.getByRole("link", { name: "Skip to tool" })).toHaveAttribute("href", "/");
  });
});

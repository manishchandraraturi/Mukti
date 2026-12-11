import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { AppRoutes } from "./AppRoutes";

describe("AppRoutes", () => {
  it("renders Review Queue on /", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: "Review Queue" })).toBeInTheDocument();
  });

  it("renders New Analysis on /analyze", () => {
    render(
      <MemoryRouter initialEntries={["/analyze"]}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: "New Analysis" })).toBeInTheDocument();
  });

  it("renders Case Detail on /cases/:caseId", () => {
    render(
      <MemoryRouter initialEntries={["/cases/MUKTI-001"]}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: "Case Detail" })).toBeInTheDocument();
    expect(screen.getByText(/MUKTI-001/)).toBeInTheDocument();
  });

  it("renders Method & Evidence on /method", () => {
    render(
      <MemoryRouter initialEntries={["/method"]}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: "Method & Evidence" })).toBeInTheDocument();
  });

  it("renders Page Not Found on unknown routes", () => {
    render(
      <MemoryRouter initialEntries={["/unknown-route"]}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: "Page Not Found" })).toBeInTheDocument();
  });
});

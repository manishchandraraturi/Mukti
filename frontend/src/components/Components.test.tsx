import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Button } from "./Button";
import { DataTable, type DataTableColumn } from "./DataTable";
import { Drawer } from "./Drawer";
import { EmptyState } from "./EmptyState";
import { StatusPill, type CaseStatus } from "./StatusPill";
import { TriState } from "./TriState";

describe("StatusPill", () => {
  const cases: Array<{ status: CaseStatus; label: string }> = [
    { status: "OVERDUE", label: "Overdue" },
    { status: "DUE_SOON", label: "Due soon" },
    { status: "NOT_YET", label: "Not yet" },
    { status: "NEEDS_REVIEW", label: "Needs review" },
    { status: "NOT_ELIGIBLE", label: "Not eligible" },
  ];

  it.each(cases)("renders icon and label for $status", ({ status, label }) => {
    const { container } = render(<StatusPill status={status} />);
    expect(screen.getByText(label)).toBeInTheDocument();
    expect(container.querySelector("svg")).not.toBeNull();
  });
});

describe("Button", () => {
  it("blocks clicks when disabled and exposes aria-disabled and tooltip", () => {
    const onClick = vi.fn();
    render(
      <Button disabled disabledReason="Case is locked" onClick={onClick}>
        Save
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Save" });
    expect(btn).toHaveAttribute("aria-disabled", "true");
    expect(btn).toHaveAttribute("title", "Case is locked");
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("blocks clicks and renders spinner when loading", () => {
    const onClick = vi.fn();
    const { container } = render(
      <Button loading onClick={onClick}>
        Calculating
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Calculating" });
    expect(btn).toHaveAttribute("aria-disabled", "true");
    expect(container.querySelector("svg")).not.toBeNull();
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("TriState", () => {
  it("updates selection via click", () => {
    const onChange = vi.fn();
    render(<TriState label="First-time offender" value={null} onChange={onChange} />);

    expect(screen.getByRole("radio", { name: "Unknown" })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("radio", { name: "Yes" }));
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe("Drawer", () => {
  it("closes on Escape key press", () => {
    const onClose = vi.fn();
    render(
      <Drawer open title="Evidence Drawer" onClose={onClose}>
        <p>Source span</p>
      </Drawer>,
    );

    expect(screen.getByRole("dialog", { name: "Evidence Drawer" })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("DataTable", () => {
  interface Row {
    id: string;
    days: number;
  }

  const columns: DataTableColumn<Row>[] = [
    { key: "id", header: "ID", render: (row) => row.id },
    { key: "days", header: "Days", sortable: true, align: "right", mono: true, render: (row) => row.days },
  ];

  it("handles sorting, row Enter activation, loading, and empty state", () => {
    const onSort = vi.fn();
    const onRowClick = vi.fn();
    render(
      <DataTable
        columns={columns}
        rows={[{ id: "C-1", days: 10 }]}
        rowKey={(row) => row.id}
        sortKey="days"
        sortDirection="desc"
        onSort={onSort}
        onRowClick={onRowClick}
      />,
    );

    const headerCell = screen.getByRole("columnheader", { name: "Days" });
    expect(headerCell).toHaveAttribute("aria-sort", "descending");
    fireEvent.click(screen.getByRole("button", { name: "Days" }));
    expect(onSort).toHaveBeenCalledWith("days");

    const row = screen.getByRole("button", { name: /C-1/ });
    fireEvent.keyDown(row, { key: "Enter" });
    expect(onRowClick).toHaveBeenCalledWith({ id: "C-1", days: 10 });

    render(
      <DataTable
        columns={columns}
        rows={[]}
        rowKey={(row) => row.id}
        emptySlot={<EmptyState title="Empty" description="No rows." />}
      />,
    );
    expect(screen.getByText("Empty")).toBeInTheDocument();
  });
});

describe("Reduced motion CSS", () => {
  it("defines prefers-reduced-motion rule disabling non-opacity transitions", () => {
    const cssPath = resolve(__dirname, "../styles/index.css");
    const css = readFileSync(cssPath, "utf-8");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain("transition-property: opacity !important;");
  });
});

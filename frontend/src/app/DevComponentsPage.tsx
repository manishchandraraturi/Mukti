import { useState, type JSX } from "react";

import { Banner } from "../components/Banner";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { DataTable, type DataTableColumn, type SortDirection } from "../components/DataTable";
import { Drawer } from "../components/Drawer";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { FileDrop } from "../components/FileDrop";
import { Skeleton } from "../components/Skeleton";
import { StatTile } from "../components/StatTile";
import { StatusPill, type CaseStatus } from "../components/StatusPill";
import { TextField } from "../components/TextField";
import { Toast } from "../components/Toast";
import { TriState, type TriStateValue } from "../components/TriState";

interface SampleRow {
  id: string;
  alias: string;
  status: CaseStatus;
  daysOverdue: number;
}

const SAMPLE_ROWS: SampleRow[] = [
  { id: "CASE-101", alias: "Accused A (fictional)", status: "OVERDUE", daysOverdue: 22 },
  { id: "CASE-102", alias: "Accused B (fictional)", status: "DUE_SOON", daysOverdue: -14 },
  { id: "CASE-103", alias: "Accused C (fictional)", status: "NEEDS_REVIEW", daysOverdue: 5 },
];

const ALL_STATUSES: CaseStatus[] = [
  "OVERDUE",
  "DUE_SOON",
  "NOT_YET",
  "NEEDS_REVIEW",
  "NOT_ELIGIBLE",
];

export function DevComponentsPage(): JSX.Element {
  const [triValue, setTriValue] = useState<TriStateValue>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sortDir, setSortDir] = useState<SortDirection>("desc");
  const [activeTile, setActiveTile] = useState<CaseStatus | null>("OVERDUE");
  const [lastSelectedFile, setLastSelectedFile] = useState<string>("none");

  const columns: DataTableColumn<SampleRow>[] = [
    { key: "id", header: "Case ID", mono: true, render: (row) => row.id },
    { key: "alias", header: "Accused", render: (row) => row.alias },
    { key: "status", header: "Status", render: (row) => <StatusPill status={row.status} /> },
    {
      key: "daysOverdue",
      header: "Days Overdue",
      align: "right",
      mono: true,
      sortable: true,
      render: (row) => (row.daysOverdue >= 0 ? String(row.daysOverdue) : `in ${Math.abs(row.daysOverdue)} days`),
    },
  ];

  const sortedRows = [...SAMPLE_ROWS].sort((a, b) =>
    sortDir === "asc" ? a.daysOverdue - b.daysOverdue : b.daysOverdue - a.daysOverdue,
  );

  return (
    <div className="min-h-screen bg-paper text-ink-900">
      <Banner />
      <main className="mx-auto flex max-w-content flex-col gap-6 p-6">
        <header>
          <h1 className="font-display text-[30px] font-semibold leading-[38px]">
            Component Gallery (Development)
          </h1>
          <p className="mt-1 text-[15px] text-ink-700">
            Every base component rendered with The Ledger tokens in all interactive states.
          </p>
        </header>

        <Card>
          <h2 className="font-display text-[22px] font-semibold leading-[30px]">StatusPill</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {ALL_STATUSES.map((status) => (
              <StatusPill key={status} status={status} />
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="font-display text-[22px] font-semibold leading-[30px]">Button</h2>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button variant="primary" onClick={() => setDrawerOpen(true)}>
              Open Drawer
            </Button>
            <Button variant="secondary" size="small" onClick={() => setActiveTile(null)}>
              Secondary Small
            </Button>
            <Button variant="ghost" onClick={() => setTriValue(true)}>
              Ghost Action
            </Button>
            <Button variant="primary" loading>
              Calculating
            </Button>
            <Button variant="secondary" disabled disabledReason="Select a case first">
              Disabled
            </Button>
          </div>
        </Card>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <StatTile
            label="Overdue"
            value={12405}
            status="OVERDUE"
            active={activeTile === "OVERDUE"}
            onClick={() => setActiveTile("OVERDUE")}
          />
          <StatTile
            label="Due Soon"
            value={18}
            status="DUE_SOON"
            active={activeTile === "DUE_SOON"}
            onClick={() => setActiveTile("DUE_SOON")}
          />
          <StatTile label="Needs Review" value={7} status="NEEDS_REVIEW" />
          <StatTile label="Total Active" value={42} />
        </section>

        <Card>
          <h2 className="font-display text-[22px] font-semibold leading-[30px]">Inputs</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <TextField label="FIR Number" helperText="Format: FIR 123/2025" defaultValue="123/2025" />
            <TextField
              label="Detention Start Date"
              errorText="Start date cannot be in the future"
              defaultValue="2099-01-01"
            />
            <TriState
              label="First-time offender"
              value={triValue}
              onChange={setTriValue}
              helperText="Unknown sets provisional one-third date and NEEDS_REVIEW"
            />
          </div>
        </Card>

        <Card>
          <h2 className="font-display text-[22px] font-semibold leading-[30px]">
            FileDrop (last file: {lastSelectedFile})
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <FileDrop onFileSelect={(file) => setLastSelectedFile(file.name)} />
            <FileDrop state="uploading" onFileSelect={() => undefined} />
            <FileDrop
              state="error"
              errorText="Unsupported file type. Upload txt, pdf, jpg, or png."
              onFileSelect={() => undefined}
            />
            <FileDrop state="disabled" onFileSelect={() => undefined} />
          </div>
        </Card>

        <section className="flex flex-col gap-4">
          <h2 className="font-display text-[22px] font-semibold leading-[30px]">DataTable States</h2>
          <DataTable
            columns={columns}
            rows={sortedRows}
            rowKey={(row) => row.id}
            sortKey="daysOverdue"
            sortDirection={sortDir}
            onSort={() => setSortDir((prev) => (prev === "asc" ? "desc" : "asc"))}
            onRowClick={() => setDrawerOpen(true)}
          />
          <DataTable columns={columns} rows={[]} rowKey={(row) => row.id} loading />
          <DataTable
            columns={columns}
            rows={[]}
            rowKey={(row) => row.id}
            error={{ message: "Failed to load review queue.", requestId: "req_98ab12", onRetry: () => undefined }}
          />
          <EmptyState
            title="No cases match the selected filter"
            description="Upload a court order or clear the active status filter to view seeded cases."
            actionLabel="Clear filter"
            onAction={() => setActiveTile(null)}
          />
        </section>

        <Card variant="sunk">
          <h2 className="font-display text-[22px] font-semibold leading-[30px]">
            Skeleton, ErrorState, Toast
          </h2>
          <div className="mt-3 flex flex-col gap-4">
            <Skeleton lines={2} className="h-4 w-full" />
            <ErrorState message="Could not parse order text." requestId="req_44ef01" onRetry={() => undefined} />
            <Toast message="Calculation updated for CASE-101." tone="success" onDismiss={() => undefined} />
          </div>
        </Card>
      </main>

      <Drawer open={drawerOpen} title="Evidence Drawer" onClose={() => setDrawerOpen(false)}>
        <p className="text-[15px] leading-6 text-ink-700">
          Press Escape or click outside this drawer to close.
        </p>
      </Drawer>
    </div>
  );
}

import { Plus, Search } from "lucide-react";
import { useCallback, useEffect, useState, type JSX } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../components/Button";
import { EmptyState } from "../../components/EmptyState";
import { ErrorState } from "../../components/ErrorState";
import { Skeleton } from "../../components/Skeleton";
import { StatTile } from "../../components/StatTile";
import {
  ApiClientError,
  deleteDemoCase,
  getStats,
  listCases,
} from "../../lib/api/client";
import type { CaseView, StatsResponse, Status } from "../../lib/api/types";
import { QueueTable } from "./QueueTable";

type StatusFilter = "ALL" | Status;

const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "OVERDUE", label: "Overdue" },
  { value: "NEEDS_REVIEW", label: "Needs review" },
  { value: "DUE_SOON", label: "Due soon" },
  { value: "NOT_YET", label: "Not yet" },
  { value: "NOT_ELIGIBLE", label: "Not eligible" },
];

export function QueuePage(): JSX.Element {
  const navigate = useNavigate();
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [items, setItems] = useState<CaseView[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deletingCaseId, setDeletingCaseId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const loadQueue = useCallback(async (): Promise<void> => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const [statsPayload, casesPayload] = await Promise.all([
        getStats(),
        listCases({
          status: statusFilter === "ALL" ? undefined : statusFilter,
          q: debouncedQuery || undefined,
        }),
      ]);
      setStats(statsPayload);
      setItems(Array.isArray(casesPayload.items) ? casesPayload.items : []);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(`${err.code}: ${err.message}`);
      } else {
        setErrorMessage("Could not load the review queue from the API.");
      }
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, debouncedQuery]);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  async function handleDeleteDemo(caseId: string): Promise<void> {
    setDeletingCaseId(caseId);
    setErrorMessage(null);
    try {
      await deleteDemoCase(caseId);
      await loadQueue();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(`${err.code}: ${err.message}`);
      } else {
        setErrorMessage(`Could not delete demo case ${caseId}.`);
      }
    } finally {
      setDeletingCaseId(null);
    }
  }

  const hasFilters = statusFilter !== "ALL" || debouncedQuery.trim().length > 0;

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[30px] font-semibold leading-[38px] text-ink-900">
            Review Queue
          </h1>
          <p className="mt-1 text-[15px] leading-6 text-ink-700">
            Undertrial custody cases ranked by BNSS Section 479 days overdue.
            {stats ? (
              <span className="ml-2 font-mono text-[13px] text-ink-500">
                As of {stats.as_of_date}
              </span>
            ) : null}
          </p>
        </div>
        <Button variant="primary" onClick={() => navigate("/analyze")}>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
            New Analysis
          </span>
        </Button>
      </div>

      {/* 4 KPI Tiles */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="Total cases"
          value={stats?.total ?? 0}
          active={statusFilter === "ALL"}
          onClick={() => setStatusFilter("ALL")}
        />
        <StatTile
          label="Overdue"
          value={stats?.overdue ?? 0}
          status="OVERDUE"
          active={statusFilter === "OVERDUE"}
          onClick={() => setStatusFilter("OVERDUE")}
        />
        <StatTile
          label="Due soon"
          value={stats?.due_soon ?? 0}
          status="DUE_SOON"
          active={statusFilter === "DUE_SOON"}
          onClick={() => setStatusFilter("DUE_SOON")}
        />
        <StatTile
          label="Needs review"
          value={stats?.needs_review ?? 0}
          status="NEEDS_REVIEW"
          active={statusFilter === "NEEDS_REVIEW"}
          onClick={() => setStatusFilter("NEEDS_REVIEW")}
        />
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 rounded-md border border-border bg-surface p-4 shadow-1 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter cases by status"
          className="flex flex-wrap items-center gap-2"
        >
          {STATUS_FILTERS.map((filter) => {
            const isActive = statusFilter === filter.value;
            return (
              <button
                key={filter.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => setStatusFilter(filter.value)}
                className={[
                  "rounded-pill border px-3 py-1.5 text-xs font-semibold transition-colors duration-[var(--dur-fast)] ease-ledger",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-feedback-focus focus-visible:outline-offset-2",
                  isActive
                    ? "border-saffron-500 bg-saffron-100 text-ink-900"
                    : "border-border-strong bg-surface text-ink-700 hover:bg-surface-sunk",
                ].join(" ")}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <label className="relative flex w-full items-center lg:max-w-xs">
          <span className="sr-only">Search by case ID or accused alias</span>
          <Search
            size={16}
            strokeWidth={1.5}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 text-ink-500"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            aria-label="Search by case ID or accused alias"
            title="Search by case ID or accused alias"
            className="h-9 w-full rounded-sm border border-border-strong bg-surface pl-9 pr-3 text-[14px] text-ink-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-feedback-focus focus-visible:outline-offset-2"
          />
        </label>
      </div>

      {/* Main Content Area */}
      {errorMessage ? (
        <ErrorState message={errorMessage} onRetry={() => void loadQueue()} />
      ) : null}

      {loading ? (
        <div
          aria-live="polite"
          aria-label="Loading review queue"
          className="flex flex-col gap-2 rounded-md border border-border bg-surface p-4 shadow-1"
        >
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : errorMessage ? null : items.length === 0 ? (
        <EmptyState
          title={
            hasFilters
              ? "No cases match the current filters"
              : "No cases loaded in the review queue"
          }
          description={
            hasFilters
              ? "Clear the status filter or search term to view all cases."
              : "Upload or paste a court order to extract fields and compute BNSS Section 479 eligibility dates."
          }
          actionLabel={hasFilters ? "Clear filters" : "New Analysis"}
          onAction={
            hasFilters
              ? () => {
                  setStatusFilter("ALL");
                  setSearchQuery("");
                  setDebouncedQuery("");
                }
              : () => navigate("/analyze")
          }
        />
      ) : (
        <QueueTable
          items={items}
          deletingCaseId={deletingCaseId}
          onOpenCase={(caseId) => navigate(`/cases/${encodeURIComponent(caseId)}`)}
          onDeleteDemo={(caseId) => void handleDeleteDemo(caseId)}
        />
      )}
    </section>
  );
}

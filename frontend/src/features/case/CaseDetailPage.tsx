import { ArrowLeft, Download, Pencil } from "lucide-react";
import { useCallback, useEffect, useState, type JSX } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { EligibilityPanel } from "../../components/EligibilityPanel";
import { EmptyState } from "../../components/EmptyState";
import { ErrorState } from "../../components/ErrorState";
import { Skeleton } from "../../components/Skeleton";
import {
  ApiClientError,
  downloadApplicationPdf,
  getCase,
  listCaseAudit,
  updateCase,
} from "../../lib/api/client";
import type { AuditItem, CaseView, PatchCaseRequest } from "../../lib/api/types";
import { AuditLogPanel } from "./AuditLogPanel";
import { CaseEditForm } from "./CaseEditForm";

function formatTriState(value: boolean | null): string {
  if (value === true) return "Yes";
  if (value === false) return "No";
  return "Unknown";
}

export function CaseDetailPage(): JSX.Element {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();

  const [caseView, setCaseView] = useState<CaseView | null>(null);
  const [auditItems, setAuditItems] = useState<AuditItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [auditLoading, setAuditLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const loadData = useCallback(async (): Promise<void> => {
    if (!caseId) {
      setNotFound(true);
      setLoading(false);
      setAuditLoading(false);
      return;
    }
    setLoading(true);
    setAuditLoading(true);
    setNotFound(false);
    setErrorMessage(null);
    setActionError(null);
    try {
      const view = await getCase(caseId);
      setCaseView(view);
      setLoading(false);
      const auditPayload = await listCaseAudit(caseId);
      setAuditItems(Array.isArray(auditPayload.items) ? auditPayload.items : []);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 404) {
        setNotFound(true);
        setCaseView(null);
      } else if (err instanceof ApiClientError) {
        setErrorMessage(`${err.code}: ${err.message}`);
      } else {
        setErrorMessage("Could not load the case record from the API.");
      }
    } finally {
      setLoading(false);
      setAuditLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function refreshAudit(targetCaseId: string): Promise<void> {
    setAuditLoading(true);
    try {
      const auditPayload = await listCaseAudit(targetCaseId);
      setAuditItems(Array.isArray(auditPayload.items) ? auditPayload.items : []);
    } catch {
      // Keep existing audit items if refresh fails
    } finally {
      setAuditLoading(false);
    }
  }

  async function handleSaveEdit(patch: PatchCaseRequest): Promise<void> {
    if (!caseId) return;
    setSaving(true);
    setActionError(null);
    try {
      const updated = await updateCase(caseId, patch);
      setCaseView(updated);
      setIsEditing(false);
      await refreshAudit(caseId);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setActionError(`${err.code}: ${err.message}`);
      } else {
        setActionError("Could not save changes to this case.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDownloadPdf(): Promise<void> {
    if (!caseId) return;
    setDownloadingPdf(true);
    setActionError(null);
    try {
      const blob = await downloadApplicationPdf(caseId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${caseId}-section-479-3-draft.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      await refreshAudit(caseId);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setActionError(`${err.code}: ${err.message}`);
      } else {
        setActionError("Could not download the draft Section 479(3) PDF.");
      }
    } finally {
      setDownloadingPdf(false);
    }
  }

  const pdfAllowed =
    caseView?.result.status === "OVERDUE" || caseView?.result.status === "NEEDS_REVIEW";

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-ink-700 hover:text-ink-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-feedback-focus focus-visible:outline-offset-2"
        >
          <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
          Back to Review Queue
        </button>

        <div>
          <h1 className="font-display text-[30px] font-semibold leading-[38px] text-ink-900">
            Case Detail
          </h1>
          <p className="mt-1 font-mono text-sm font-medium text-ink-700">
            Case ID: {caseId ?? "unknown"}
          </p>
        </div>
      </div>

      {loading ? (
        <div
          aria-live="polite"
          aria-label="Loading case details"
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          <div className="flex flex-col gap-4 lg:col-span-8">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-72 w-full" />
          </div>
          <div className="flex flex-col gap-4 lg:col-span-4">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      ) : notFound ? (
        <EmptyState
          title="Case record not found"
          description={`No case with ID "${caseId ?? "unknown"}" exists in the database. Return to the review queue.`}
          actionLabel="Return to Review Queue"
          onAction={() => navigate("/")}
        />
      ) : errorMessage ? (
        <ErrorState message={errorMessage} onRetry={() => void loadData()} />
      ) : caseView ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 8 columns */}
          <div className="flex flex-col gap-5 lg:col-span-8">
            <Card className="flex flex-col gap-4 p-5">
              <div className="flex flex-col gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-[22px] font-semibold leading-7 text-ink-900">
                      {caseView.case.accused_alias}
                    </h2>
                    {caseView.case.is_demo ? (
                      <span className="rounded-pill border border-border-strong bg-saffron-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-ink-900">
                        Demo
                      </span>
                    ) : null}
                    {caseView.case.reviewed ? (
                      <span className="rounded-pill border border-border bg-surface-sunk px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-ink-700">
                        Reviewed
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[14px] text-ink-700">
                    {caseView.case.court ?? "Court not recorded"}
                    {caseView.case.fir_number
                      ? ` · ${/^fir\b/i.test(caseView.case.fir_number.trim()) ? caseView.case.fir_number.trim() : `FIR ${caseView.case.fir_number.trim()}`}`
                      : ""}
                  </p>
                  <p className="mt-1 font-mono text-[13px] text-ink-700">
                    {caseView.case.sections.map((s) => `${s.act} ${s.section}`).join(", ")}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                  <Button
                    variant="secondary"
                    size="small"
                    onClick={() => setIsEditing((prev) => !prev)}
                  >
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <Pencil size={14} strokeWidth={1.5} aria-hidden="true" />
                      {isEditing ? "Close editor" : "Edit Case Inputs"}
                    </span>
                  </Button>
                  <Button
                    variant="primary"
                    size="small"
                    loading={downloadingPdf}
                    disabled={!pdfAllowed}
                    disabledReason="Draft application is only available for OVERDUE or NEEDS_REVIEW cases"
                    onClick={() => void handleDownloadPdf()}
                  >
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <Download size={14} strokeWidth={1.5} aria-hidden="true" />
                      Download Draft Section 479(3) PDF
                    </span>
                  </Button>
                </div>
              </div>

              {actionError ? <ErrorState message={actionError} /> : null}
            </Card>

            {isEditing ? (
              <CaseEditForm
                record={caseView.case}
                saving={saving}
                onSave={handleSaveEdit}
                onCancel={() => setIsEditing(false)}
              />
            ) : null}

            <EligibilityPanel
              result={caseView.result}
              detentionStartDate={caseView.case.detention_start_date}
              delayByAccusedDays={caseView.case.delay_by_accused_days}
            />
          </div>

          {/* Right 4 columns */}
          <div className="flex flex-col gap-5 lg:col-span-4">
            <Card className="flex flex-col gap-3 p-4">
              <h2 className="border-b border-border pb-2.5 text-base font-semibold text-ink-900">
                Stored case inputs
              </h2>
              <dl className="grid grid-cols-1 gap-2.5 text-[13px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-500">Detention start</dt>
                  <dd className="font-mono text-ink-900">{caseView.case.detention_start_date}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-500">First-time offender</dt>
                  <dd className="font-medium text-ink-900">
                    {formatTriState(caseView.case.first_time_offender)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-500">Delay by accused</dt>
                  <dd className="font-mono text-ink-900">
                    {caseView.case.delay_by_accused_days} days
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-500">Other cases pending</dt>
                  <dd className="font-medium text-ink-900">
                    {formatTriState(caseView.case.other_cases_pending)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-500">Source document</dt>
                  <dd className="truncate font-mono text-ink-700">
                    {caseView.case.source_document_id ?? "Seed / manual"}
                  </dd>
                </div>
              </dl>
            </Card>

            <AuditLogPanel items={auditItems} loading={auditLoading} />
          </div>
        </div>
      ) : null}
    </section>
  );
}

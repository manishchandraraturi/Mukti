import { CheckCircle2, ExternalLink, Scale, ShieldAlert } from "lucide-react";
import { useCallback, useEffect, useState, type JSX } from "react";
import { useNavigate } from "react-router-dom";

import doodleWindowUrl from "../../assets/doodle-window.svg";
import { Card } from "../../components/Card";
import { ErrorState } from "../../components/ErrorState";
import { Skeleton } from "../../components/Skeleton";
import { ApiClientError, getEvaluation, listSections } from "../../lib/api/client";
import type { EvaluationResponse, SectionItem } from "../../lib/api/types";
import { EvaluationPanel } from "./EvaluationPanel";

const SECTION_479_RULES = [
  {
    title: "General threshold — one-half (Section 479(1))",
    detail:
      "Undertrials accused of offences not carrying death or life imprisonment reach eligibility after serving one-half of the maximum imprisonment period.",
  },
  {
    title: "First-time offenders — one-third (first proviso)",
    detail:
      "A person with no previous conviction for any offence reaches eligibility for release on bond after serving one-third of the maximum period.",
  },
  {
    title: "Exclusions — death or life offences",
    detail:
      "Offences punishable with death or life imprisonment are marked NOT_ELIGIBLE with reason code LIFE_OR_DEATH_OFFENCE.",
  },
  {
    title: "Delay caused by the accused (Explanation)",
    detail:
      "Detention days caused by delay attributable to the accused are excluded by adding those days to every computed milestone date.",
  },
  {
    title: "Multiple offences or pending cases (Section 479(2))",
    detail:
      "When more than one offence or another pending case is recorded, Mukti flags NEEDS_REVIEW with provisional dates instead of deciding automatically.",
  },
  {
    title: "Jail Superintendent draft (Section 479(3))",
    detail:
      "Applications are drafted for the Jail Superintendent in writing and marked DRAFT. Mukti never auto-files or contacts any court.",
  },
  {
    title: "Term arithmetic convention",
    detail:
      "Years convert to 365 days and months convert to 30 days (documented assumption pending legal sign-off).",
  },
];

export function MethodPage(): JSX.Element {
  const navigate = useNavigate();
  const [sections, setSections] = useState<SectionItem[]>([]);
  const [evaluation, setEvaluation] = useState<EvaluationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadMeta = useCallback(async (): Promise<void> => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const [sectionsPayload, evalPayload] = await Promise.all([
        listSections(),
        getEvaluation(),
      ]);
      setSections(Array.isArray(sectionsPayload) ? sectionsPayload : []);
      setEvaluation(evalPayload);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(`${err.code}: ${err.message}`);
      } else {
        setErrorMessage("Could not load law table and evaluation data.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMeta();
  }, [loadMeta]);

  return (
    <section className="flex flex-col gap-8">
      {/* Dark navy deck-cover hero band */}
      <div className="relative overflow-hidden rounded-md bg-navy-900 px-6 py-8 text-ink-inverse shadow-2 sm:px-8 sm:py-10">
        <div
          aria-hidden="true"
          className="mukti-hero-halo pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-pill"
        />
        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-saffron-500">
              BNSS Section 479 · Open Decision Support
            </p>
            <h1 className="mt-2 font-display text-[36px] font-semibold leading-[44px] text-ink-inverse sm:text-[40px] sm:leading-[48px]">
              Method &amp; Evidence
            </h1>
            <p className="mt-2 text-[15px] leading-6 text-paper">
              Rules as implemented, offence-section law table with official source links, and live
              evaluation results. A human always reads the court order and decides.
            </p>
          </div>
          <div className="shrink-0 self-start rounded-md bg-surface p-2 shadow-1 sm:self-center">
            <img
              src={doodleWindowUrl}
              alt=""
              aria-hidden="true"
              className="h-24 w-24 select-none sm:h-28 sm:w-28"
            />
          </div>
        </div>
      </div>

      {/* Law disclaimer */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-md border border-border-strong bg-saffron-100 p-4 text-[14px] leading-6 text-ink-900"
      >
        <ShieldAlert
          size={18}
          strokeWidth={1.5}
          aria-hidden="true"
          className="mt-1 shrink-0 text-saffron-600"
        />
        <p>
          <strong>Decision-support tool, not legal advice.</strong> All sample cases are fictional.
          Primary statutory text and legal-aid sign-off are tracked in <code>docs/law-rules.md</code>{" "}
          (Section 6). A human always reviews the court order and decides.
        </p>
      </div>

      {/* Law as implemented */}
      <section className="flex flex-col gap-4">
        <h2 className="inline-flex items-center gap-2 font-display text-[24px] font-semibold leading-8 text-ink-900">
          <Scale size={20} strokeWidth={1.5} aria-hidden="true" className="text-ink-500" />
          Law as implemented (BNSS Section 479)
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {SECTION_479_RULES.map((rule) => (
            <Card key={rule.title} className="p-4">
              <h3 className="text-[15px] font-semibold text-ink-900">{rule.title}</h3>
              <p className="mt-1 text-[14px] leading-6 text-ink-700">{rule.detail}</p>
            </Card>
          ))}
        </div>
      </section>

      {errorMessage ? (
        <ErrorState message={errorMessage} onRetry={() => void loadMeta()} />
      ) : null}

      {/* Offence-section law table */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-[24px] font-semibold leading-8 text-ink-900">
              Offence-section law table
            </h2>
            <p className="text-[14px] text-ink-700">
              Live entries served by <code>GET /api/sections</code>.
            </p>
          </div>
          {!loading ? (
            <span className="font-mono text-xs text-ink-500">
              {sections.length} {sections.length === 1 ? "section" : "sections"}
            </span>
          ) : null}
        </div>

        {loading ? (
          <Card className="flex flex-col gap-2 p-4">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </Card>
        ) : sections.length === 0 ? (
          <Card className="p-4 text-[14px] text-ink-700">
            No offence sections returned by the API.
          </Card>
        ) : (
          <div className="overflow-x-auto rounded-md border border-border bg-surface shadow-1">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead className="border-b border-border-strong bg-surface-sunk">
                <tr>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
                    Act
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
                    Section
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
                    Offence title
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
                    Max term
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
                    Verification
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
                    Source
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sections.map((sec) => (
                  <tr key={`${sec.act}-${sec.section}`}>
                    <td className="whitespace-nowrap px-4 py-3 font-mono font-medium text-ink-900">
                      {sec.act}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-ink-900">
                      {sec.section}
                    </td>
                    <td className="px-4 py-3 text-ink-900">{sec.title}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-ink-700">
                      {sec.max_term_label}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {sec.verified ? (
                        <span className="inline-flex items-center gap-1 rounded-pill bg-status-notyet-bg px-2.5 py-0.5 text-xs font-semibold text-status-notyet-fg">
                          <CheckCircle2 size={14} strokeWidth={1.5} aria-hidden="true" />
                          Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-pill bg-status-review-bg px-2.5 py-0.5 text-xs font-semibold text-status-review-fg">
                          Unverified
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {sec.source_url ? (
                        <a
                          href={sec.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-ink-900 underline decoration-border-strong underline-offset-2 hover:text-saffron-600"
                        >
                          Source
                          <ExternalLink size={12} strokeWidth={1.5} aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-xs text-ink-500">Not supplied by API</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Evaluation results */}
      <section className="flex flex-col gap-4">
        <h2 className="font-display text-[24px] font-semibold leading-8 text-ink-900">
          Evaluation results
        </h2>
        {loading ? (
          <Card className="flex flex-col gap-2 p-4">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-32 w-full" />
          </Card>
        ) : (
          <EvaluationPanel
            evaluation={evaluation}
            onReturnHome={() => navigate("/")}
          />
        )}
      </section>
    </section>
  );
}

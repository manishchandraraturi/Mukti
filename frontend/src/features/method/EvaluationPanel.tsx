import type { JSX } from "react";

import { Card } from "../../components/Card";
import { EmptyState } from "../../components/EmptyState";
import type { EvaluationResponse } from "../../lib/api/types";

export interface EvaluationPanelProps {
  evaluation: EvaluationResponse | null;
  onReturnHome: () => void;
}

function formatMetricValue(value: unknown): string {
  if (typeof value === "number") {
    return Number.isInteger(value) ? String(value) : value.toFixed(3);
  }
  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }
  if (typeof value === "string") {
    return value;
  }
  if (value === null || value === undefined) {
    return "—";
  }
  return JSON.stringify(value);
}

function KeyValueTable({
  title,
  data,
}: {
  title: string;
  data: Record<string, unknown>;
}): JSX.Element | null {
  const entries = Object.entries(data);
  if (entries.length === 0) {
    return null;
  }

  return (
    <Card className="flex flex-col gap-3 p-4">
      <h3 className="text-base font-semibold text-ink-900">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead className="border-b border-border-strong bg-surface-sunk">
            <tr>
              <th className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
                Metric
              </th>
              <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
                Value
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {entries.map(([key, value]) => (
              <tr key={key}>
                <td className="px-3 py-2 font-mono text-ink-900">{key}</td>
                <td className="px-3 py-2 text-right font-mono tabular-nums text-ink-700">
                  {formatMetricValue(value)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function MatrixTable({
  title,
  data,
}: {
  title: string;
  data: Record<string, unknown>;
}): JSX.Element | null {
  const entries = Object.entries(data);
  if (entries.length === 0) {
    return null;
  }

  const allKeys = Array.from(
    new Set(
      entries.flatMap(([, row]) =>
        typeof row === "object" && row !== null ? Object.keys(row as Record<string, unknown>) : [],
      ),
    ),
  );

  if (allKeys.length === 0) {
    return <KeyValueTable title={title} data={data} />;
  }

  return (
    <Card className="flex flex-col gap-3 p-4">
      <h3 className="text-base font-semibold text-ink-900">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead className="border-b border-border-strong bg-surface-sunk">
            <tr>
              <th className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
                Group
              </th>
              {allKeys.map((col) => (
                <th
                  key={col}
                  className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-[0.06em] text-ink-500"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {entries.map(([group, row]) => {
              const record =
                typeof row === "object" && row !== null
                  ? (row as Record<string, unknown>)
                  : {};
              return (
                <tr key={group}>
                  <td className="px-3 py-2 font-mono font-medium text-ink-900">{group}</td>
                  {allKeys.map((col) => (
                    <td
                      key={col}
                      className="px-3 py-2 text-right font-mono tabular-nums text-ink-700"
                    >
                      {formatMetricValue(record[col])}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function EvaluationPanel({
  evaluation,
  onReturnHome,
}: EvaluationPanelProps): JSX.Element {
  if (!evaluation || evaluation.available === false) {
    return (
      <EmptyState
        title="No evaluation run recorded yet"
        description="Evaluation metrics, field-level accuracy, and ablation results appear here once the offline evaluation harness writes evaluation/results.json."
        actionLabel="Return to Review Queue"
        onAction={onReturnHome}
      />
    );
  }

  const failures = Array.isArray(evaluation.failures) ? evaluation.failures : [];
  const failureColumns =
    failures.length > 0 ? Array.from(new Set(failures.flatMap((row) => Object.keys(row)))) : [];

  return (
    <div className="flex flex-col gap-4">
      {evaluation.engine_version || evaluation.generated_at ? (
        <p className="font-mono text-xs text-ink-500">
          {evaluation.engine_version ? `Engine: ${evaluation.engine_version}` : ""}
          {evaluation.engine_version && evaluation.generated_at ? " · " : ""}
          {evaluation.generated_at ? `Generated: ${evaluation.generated_at}` : ""}
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {evaluation.overall ? (
          <KeyValueTable title="Overall metrics" data={evaluation.overall} />
        ) : null}
        {evaluation.ablation ? (
          <MatrixTable title="Ablation (regex vs AI-assisted)" data={evaluation.ablation} />
        ) : null}
      </div>

      {evaluation.by_type ? (
        <MatrixTable title="Accuracy by order type" data={evaluation.by_type} />
      ) : null}
      {evaluation.by_split ? (
        <MatrixTable title="Accuracy by dataset split" data={evaluation.by_split} />
      ) : null}
      {evaluation.by_field ? (
        <MatrixTable title="Field-level accuracy" data={evaluation.by_field} />
      ) : null}

      {failures.length > 0 ? (
        <Card className="flex flex-col gap-3 p-4">
          <h3 className="text-base font-semibold text-ink-900">
            Failures ({failures.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead className="border-b border-border-strong bg-surface-sunk">
                <tr>
                  {failureColumns.map((col) => (
                    <th
                      key={col}
                      className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.06em] text-ink-500"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {failures.map((row, idx) => (
                  <tr key={idx}>
                    {failureColumns.map((col) => (
                      <td key={col} className="px-3 py-2 font-mono text-ink-700">
                        {formatMetricValue(row[col])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}
    </div>
  );
}

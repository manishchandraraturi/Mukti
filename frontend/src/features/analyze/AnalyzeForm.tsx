import { Plus, Trash2 } from "lucide-react";
import type { JSX } from "react";

import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { TextField } from "../../components/TextField";
import { TriState } from "../../components/TriState";
import type { Act, CaseInput, ExtractedField, SectionRef } from "../../lib/api/types";

export interface AnalyzeFormProps {
  draft: CaseInput;
  fields: Record<string, ExtractedField>;
  activeField: string | null;
  onFocusField: (fieldName: string) => void;
  onChange: (next: CaseInput) => void;
  onRecalculate: () => void;
  onSave: () => void;
  calculating: boolean;
  saving: boolean;
}

function confidenceBadge(field?: ExtractedField): JSX.Element {
  const conf = field?.confidence ?? 0;
  const source = field?.source ?? "missing";
  const label = conf >= 0.85 ? "High" : conf >= 0.5 ? "Medium" : "Low";
  const tone =
    conf >= 0.85
      ? "bg-status-notyet-bg text-status-notyet-fg"
      : conf >= 0.5
        ? "bg-status-duesoon-bg text-status-duesoon-fg"
        : "bg-status-review-bg text-status-review-fg";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-pill px-2 py-0.5 font-mono text-[11px] font-semibold ${tone}`}
    >
      {label} {Math.round(conf * 100)}% · {source}
    </span>
  );
}

export function AnalyzeForm({
  draft,
  fields,
  activeField,
  onFocusField,
  onChange,
  onRecalculate,
  onSave,
  calculating,
  saving,
}: AnalyzeFormProps): JSX.Element {
  function updateSection(index: number, patch: Partial<SectionRef>): void {
    const nextSections = draft.sections.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item,
    );
    onChange({ ...draft, sections: nextSections });
  }

  function addSection(): void {
    onChange({ ...draft, sections: [...draft.sections, { act: "IPC", section: "" }] });
  }

  function removeSection(index: number): void {
    onChange({ ...draft, sections: draft.sections.filter((_, idx) => idx !== index) });
  }

  const fieldRing = (name: string): string =>
    activeField === name ? "rounded-sm bg-saffron-100/40 p-2 -mx-2" : "p-2 -mx-2";

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-base font-semibold text-ink-900">Verify Extracted Fields</h2>

      <div className={fieldRing("case_id")} onClick={() => onFocusField("case_id")}>
        <div className="mb-1 flex items-center justify-end">{confidenceBadge(fields.case_id)}</div>
        <TextField
          label="Case ID"
          helperText="Allowed: letters, numbers, dot, dash, underscore (max 64 chars, no /)"
          value={draft.case_id}
          onFocus={() => onFocusField("case_id")}
          onChange={(e) => onChange({ ...draft, case_id: e.target.value })}
        />
      </div>

      <div className={fieldRing("accused_alias")} onClick={() => onFocusField("accused_alias")}>
        <div className="mb-1 flex items-center justify-end">
          {confidenceBadge(fields.accused_alias)}
        </div>
        <TextField
          label="Accused Alias (fictional)"
          value={draft.accused_alias}
          onFocus={() => onFocusField("accused_alias")}
          onChange={(e) => onChange({ ...draft, accused_alias: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className={fieldRing("court")} onClick={() => onFocusField("court")}>
          <div className="mb-1 flex items-center justify-end">{confidenceBadge(fields.court)}</div>
          <TextField
            label="Court"
            value={draft.court ?? ""}
            onFocus={() => onFocusField("court")}
            onChange={(e) => onChange({ ...draft, court: e.target.value || null })}
          />
        </div>
        <div className={fieldRing("fir_number")} onClick={() => onFocusField("fir_number")}>
          <div className="mb-1 flex items-center justify-end">
            {confidenceBadge(fields.fir_number)}
          </div>
          <TextField
            label="FIR Number"
            value={draft.fir_number ?? ""}
            onFocus={() => onFocusField("fir_number")}
            onChange={(e) => onChange({ ...draft, fir_number: e.target.value || null })}
          />
        </div>
      </div>

      <div className={fieldRing("sections")} onClick={() => onFocusField("sections")}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
            Offence Sections
          </span>
          {confidenceBadge(fields.sections)}
        </div>
        <div className="flex flex-col gap-2">
          {draft.sections.map((sec, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <select
                aria-label={`Act for section ${idx + 1}`}
                value={sec.act}
                onChange={(e) => updateSection(idx, { act: e.target.value as Act })}
                className="h-10 rounded-sm border border-border-strong bg-surface px-2 font-mono text-sm text-ink-900"
              >
                <option value="IPC">IPC</option>
                <option value="BNS">BNS</option>
              </select>
              <input
                aria-label={`Section number ${idx + 1}`}
                type="text"
                value={sec.section}
                onFocus={() => onFocusField("sections")}
                onChange={(e) => updateSection(idx, { section: e.target.value })}
                className="h-10 flex-1 rounded-sm border border-border-strong bg-surface px-3 font-mono text-sm text-ink-900"
              />
              <Button
                variant="ghost"
                size="small"
                aria-label={`Remove section ${idx + 1}`}
                onClick={() => removeSection(idx)}
              >
                <Trash2 size={16} strokeWidth={1.5} aria-hidden="true" />
              </Button>
            </div>
          ))}
          <Button variant="secondary" size="small" onClick={addSection} className="w-fit">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>Add section</span>
            </span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div
          className={fieldRing("detention_start_date")}
          onClick={() => onFocusField("detention_start_date")}
        >
          <div className="mb-1 flex items-center justify-end">
            {confidenceBadge(fields.detention_start_date)}
          </div>
          <TextField
            label="Detention Start Date"
            type="date"
            value={draft.detention_start_date}
            onFocus={() => onFocusField("detention_start_date")}
            onChange={(e) => onChange({ ...draft, detention_start_date: e.target.value })}
          />
        </div>
        <div
          className={fieldRing("delay_by_accused_days")}
          onClick={() => onFocusField("delay_by_accused_days")}
        >
          <div className="mb-1 flex items-center justify-end">
            {confidenceBadge(fields.delay_by_accused_days)}
          </div>
          <TextField
            label="Delay by Accused (days)"
            type="number"
            min={0}
            value={String(draft.delay_by_accused_days)}
            onFocus={() => onFocusField("delay_by_accused_days")}
            onChange={(e) =>
              onChange({
                ...draft,
                delay_by_accused_days: Math.max(0, Number.parseInt(e.target.value || "0", 10) || 0),
              })
            }
          />
        </div>
      </div>

      <div
        className={fieldRing("first_time_offender")}
        onClick={() => onFocusField("first_time_offender")}
      >
        <div className="mb-1 flex items-center justify-end">
          {confidenceBadge(fields.first_time_offender)}
        </div>
        <TriState
          label="First-time offender"
          value={draft.first_time_offender}
          onChange={(next) => onChange({ ...draft, first_time_offender: next })}
        />
      </div>

      <div
        className={fieldRing("other_cases_pending")}
        onClick={() => onFocusField("other_cases_pending")}
      >
        <div className="mb-1 flex items-center justify-end">
          {confidenceBadge(fields.other_cases_pending)}
        </div>
        <TriState
          label="Other cases pending"
          value={draft.other_cases_pending}
          onChange={(next) => onChange({ ...draft, other_cases_pending: next })}
        />
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <Button variant="secondary" loading={calculating} onClick={onRecalculate}>
          Recalculate
        </Button>
        <Button variant="primary" loading={saving} onClick={onSave}>
          Save to Review Queue
        </Button>
      </div>
    </Card>
  );
}

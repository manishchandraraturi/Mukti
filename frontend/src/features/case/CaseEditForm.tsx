import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent, type JSX } from "react";

import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { TextField } from "../../components/TextField";
import { TriState } from "../../components/TriState";
import type { Act, CaseRecord, PatchCaseRequest, SectionRef } from "../../lib/api/types";

export interface CaseEditFormProps {
  record: CaseRecord;
  saving: boolean;
  onSave: (patch: PatchCaseRequest) => Promise<void>;
  onCancel: () => void;
}

export function CaseEditForm({
  record,
  saving,
  onSave,
  onCancel,
}: CaseEditFormProps): JSX.Element {
  const [accusedAlias, setAccusedAlias] = useState(record.accused_alias);
  const [court, setCourt] = useState(record.court ?? "");
  const [firNumber, setFirNumber] = useState(record.fir_number ?? "");
  const [sections, setSections] = useState<SectionRef[]>(
    record.sections.length > 0 ? record.sections.map((s) => ({ ...s })) : [{ act: "IPC", section: "" }],
  );
  const [detentionStartDate, setDetentionStartDate] = useState(record.detention_start_date);
  const [firstTimeOffender, setFirstTimeOffender] = useState<boolean | null>(
    record.first_time_offender,
  );
  const [delayDays, setDelayDays] = useState(String(record.delay_by_accused_days));
  const [otherCasesPending, setOtherCasesPending] = useState<boolean | null>(
    record.other_cases_pending,
  );
  const [reviewed, setReviewed] = useState(record.reviewed);
  const [validationError, setValidationError] = useState<string | null>(null);

  function updateSection(index: number, next: Partial<SectionRef>): void {
    setSections((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...next } : item)),
    );
  }

  function removeSection(index: number): void {
    setSections((prev) => (prev.length <= 1 ? prev : prev.filter((_, idx) => idx !== index)));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const cleanedSections = sections
      .map((s) => ({ act: s.act, section: s.section.trim() }))
      .filter((s) => s.section.length > 0);
    if (cleanedSections.length === 0) {
      setValidationError("At least one offence section is required.");
      return;
    }
    if (!detentionStartDate.trim()) {
      setValidationError("Detention start date is required.");
      return;
    }
    const parsedDelay = Number.parseInt(delayDays, 10);
    if (Number.isNaN(parsedDelay) || parsedDelay < 0) {
      setValidationError("Delay by accused must be a non-negative integer.");
      return;
    }
    setValidationError(null);
    void onSave({
      accused_alias: accusedAlias.trim() || record.accused_alias,
      court: court.trim() || null,
      fir_number: firNumber.trim() || null,
      sections: cleanedSections,
      detention_start_date: detentionStartDate,
      first_time_offender: firstTimeOffender,
      delay_by_accused_days: parsedDelay,
      other_cases_pending: otherCasesPending,
      reviewed,
    });
  }

  return (
    <Card className="p-5">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
          <h2 className="text-base font-semibold text-ink-900">Edit case inputs</h2>
          <span className="font-mono text-xs text-ink-500">{record.case_id}</span>
        </div>

        {validationError ? (
          <p role="alert" className="text-[13px] font-medium text-feedback-error">
            {validationError}
          </p>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            id="edit-accused-alias"
            label="Accused alias"
            value={accusedAlias}
            onChange={(event) => setAccusedAlias(event.target.value)}
          />
          <TextField
            id="edit-detention-start"
            label="Detention start date"
            type="date"
            value={detentionStartDate}
            onChange={(event) => setDetentionStartDate(event.target.value)}
          />
          <TextField
            id="edit-court"
            label="Court"
            value={court}
            onChange={(event) => setCourt(event.target.value)}
          />
          <TextField
            id="edit-fir"
            label="FIR number"
            value={firNumber}
            onChange={(event) => setFirNumber(event.target.value)}
          />
          <TextField
            id="edit-delay-days"
            label="Delay by accused (days)"
            type="number"
            min={0}
            value={delayDays}
            onChange={(event) => setDelayDays(event.target.value)}
          />
        </div>

        <fieldset className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <legend className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-500">
              Offence sections
            </legend>
            <Button
              size="small"
              variant="secondary"
              onClick={() => setSections((prev) => [...prev, { act: "IPC", section: "" }])}
            >
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
                Add section
              </span>
            </Button>
          </div>
          <div className="flex flex-col gap-2">
            {sections.map((sec, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <select
                  aria-label={`Act for section ${idx + 1}`}
                  value={sec.act}
                  onChange={(event) =>
                    updateSection(idx, { act: event.target.value as Act })
                  }
                  className="h-9 rounded-sm border border-border-strong bg-surface px-2.5 text-[14px] text-ink-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-feedback-focus focus-visible:outline-offset-2"
                >
                  <option value="IPC">IPC</option>
                  <option value="BNS">BNS</option>
                </select>
                <input
                  aria-label={`Section number ${idx + 1}`}
                  type="text"
                  value={sec.section}
                  onChange={(event) => updateSection(idx, { section: event.target.value })}
                  className="h-9 min-w-0 flex-1 rounded-sm border border-border-strong bg-surface px-3 font-mono text-[14px] text-ink-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-feedback-focus focus-visible:outline-offset-2"
                />
                <Button
                  size="small"
                  variant="ghost"
                  disabled={sections.length <= 1}
                  aria-label={`Remove section ${idx + 1}`}
                  onClick={() => removeSection(idx)}
                >
                  <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TriState
            label="First-time offender"
            value={firstTimeOffender}
            onChange={setFirstTimeOffender}
          />
          <TriState
            label="Other cases pending"
            value={otherCasesPending}
            onChange={setOtherCasesPending}
          />
        </div>

        <label className="inline-flex items-center gap-2 text-[14px] text-ink-900">
          <input
            type="checkbox"
            checked={reviewed}
            onChange={(event) => setReviewed(event.target.checked)}
            className="h-4 w-4 rounded-sm border border-border-strong accent-saffron-500"
          />
          <span>Mark inputs as human-reviewed</span>
        </label>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
          <Button variant="secondary" disabled={saving} onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={saving}>
            Save &amp; recalculate
          </Button>
        </div>
      </form>
    </Card>
  );
}

"""The data contract for Mukti (owner Shreesha).

Every model here mirrors docs/architecture.md section 6 exactly. Names, types and
Optional-ness are canonical: the extraction code, the engine, the API and the PDF
all pass these objects, so a rename here is a breaking change.
"""

from __future__ import annotations

from datetime import date, datetime
from typing import Any, Literal

from pydantic import BaseModel, Field

ENGINE_VERSION = "mukti-rules-1.0.0"

Act = Literal["BNS", "IPC"]
Status = Literal["OVERDUE", "DUE_SOON", "NOT_YET", "NEEDS_REVIEW", "NOT_ELIGIBLE"]
Threshold = Literal["ONE_THIRD", "ONE_HALF"]
ReasonCode = Literal[
    "MULTIPLE_OFFENCES_479_2",
    "OTHER_CASES_PENDING_479_2",
    "FIRST_TIME_UNKNOWN",
    "OTHER_CASES_UNKNOWN",
    "SECTION_UNKNOWN",
    "SECTION_UNVERIFIED",
    "LIFE_OR_DEATH_OFFENCE",
    "EXCEEDS_MAX_TERM",
]


class SectionRef(BaseModel):
    """One offence section as written in the order, e.g. act="IPC", section="379"."""

    act: Act
    section: str


class CaseInput(BaseModel):
    """The human-editable inputs of a case. Results are computed from these, never stored."""

    case_id: str
    accused_alias: str
    court: str | None = None
    fir_number: str | None = None
    sections: list[SectionRef] = Field(min_length=1)
    # "Not in the future" is checked in the API (FUTURE_START_DATE), not here:
    # docs/schema.md section 3 keeps request validation out of the schema.
    detention_start_date: date
    first_time_offender: bool | None = None
    delay_by_accused_days: int = Field(0, ge=0)
    other_cases_pending: bool | None = None


class Reason(BaseModel):
    """A review reason: why a human must look at this case."""

    code: ReasonCode
    message: str


class WorkingStep(BaseModel):
    """One numbered step of the plain-English working shown to the user."""

    step: int
    text: str


class EligibilityResult(BaseModel):
    """The Section 479 result. Computed at read time with today's date."""

    status: Status
    provisional: bool
    threshold: Threshold | None
    max_punishment_label: str | None
    max_punishment_days: int | None
    one_third_date: date | None
    one_half_date: date | None
    eligible_date: date | None
    max_term_end_date: date | None
    days_in_custody: int
    days_overdue: int | None  # negative = days still to go
    reasons: list[Reason]
    legal_notes: list[str]
    working: list[WorkingStep]
    engine_version: str
    as_of_date: date


class CaseRecord(BaseModel):
    """A stored case, as read from the cases table."""

    id: str
    case_id: str
    accused_alias: str
    court: str | None = None
    fir_number: str | None = None
    sections: list[SectionRef]
    detention_start_date: date
    first_time_offender: bool | None = None
    delay_by_accused_days: int = 0
    other_cases_pending: bool | None = None
    is_demo: bool = False
    source_document_id: str | None = None
    reviewed: bool = False
    created_at: datetime
    updated_at: datetime


class CaseView(BaseModel):
    """A case together with its result, as returned by the API."""

    case: CaseRecord
    result: EligibilityResult


class EvidenceSpan(BaseModel):
    """Where in the order text a value was found, as character offsets."""

    start: int
    end: int
    text: str


class ExtractedField(BaseModel):
    """One extracted input value with its confidence and provenance."""

    value: Any | None
    confidence: float  # 0.0 to 1.0
    source: Literal["regex", "llm", "merged", "default", "missing"]
    evidence: EvidenceSpan | None = None


class ExtractionResult(BaseModel):
    """Output of the extraction pipeline: per-field values plus honest status of OCR and AI."""

    fields: dict[str, ExtractedField]  # keys = CaseInput field names
    case_draft: dict  # best-effort CaseInput values (nullable)
    text: str
    source_document_id: str | None
    ocr: dict  # {backend, status}
    ai: dict  # {status: used|not_configured|disabled|failed, model}
    warnings: list[str]

"""Helpers for the cases routes (P6-a): input conversion, audit rows and sorting.

The routes never store or cache an EligibilityResult. Every view in this module
calls calculate_eligibility at request time (docs/schema.md section 1). The
engine clock is read through ``app.engine.term_math.today_in_kolkata`` so tests
can move "today" without touching the database.
"""

from __future__ import annotations

import json
import re
from datetime import date
from typing import Any

from sqlmodel import Session

from app.db import repository
from app.db.models import AuditLog
from app.engine import term_math
from app.engine.rules import calculate_eligibility
from app.schemas import CaseInput, CaseRecord, CaseView, EligibilityResult

VALID_STATUSES: tuple[str, ...] = (
    "OVERDUE",
    "DUE_SOON",
    "NOT_YET",
    "NEEDS_REVIEW",
    "NOT_ELIGIBLE",
)
VALID_SORTS: tuple[str, ...] = ("days_overdue_desc", "days_overdue_asc")
CASE_ID_PATTERN = re.compile(r"^[A-Za-z0-9._-]+$")
CASE_ID_MAX_LENGTH = 64
CASE_INPUT_FIELDS: tuple[str, ...] = (
    "case_id",
    "accused_alias",
    "court",
    "fir_number",
    "sections",
    "detention_start_date",
    "first_time_offender",
    "delay_by_accused_days",
    "other_cases_pending",
)


def current_today() -> date:
    """Return today's date in Asia/Kolkata through the engine clock."""
    return term_math.today_in_kolkata()


def record_to_input(record: CaseRecord) -> CaseInput:
    """Convert a stored CaseRecord (inputs only) into a validated CaseInput."""
    return CaseInput(
        case_id=record.case_id,
        accused_alias=record.accused_alias,
        court=record.court,
        fir_number=record.fir_number,
        sections=record.sections,
        detention_start_date=record.detention_start_date,
        first_time_offender=record.first_time_offender,
        delay_by_accused_days=record.delay_by_accused_days,
        other_cases_pending=record.other_cases_pending,
    )


def build_case_view(record: CaseRecord, today: date | None = None) -> CaseView:
    """Compute a fresh CaseView for a stored record at request time."""
    case_input = record_to_input(record)
    result = calculate_eligibility(case_input, today=today)
    return CaseView(case=record, result=result)


def merge_case_input(record: CaseRecord, updates: dict[str, Any]) -> CaseInput:
    """Merge a partial input update onto the stored inputs and re-validate as CaseInput.

    ``case_id`` is the unique key, so the stored value wins over any body value.
    Raises pydantic.ValidationError when the merged inputs are invalid.
    """
    merged = record_to_input(record).model_dump()
    for field in CASE_INPUT_FIELDS:
        if field in updates:
            merged[field] = updates[field]
    merged["case_id"] = record.case_id
    return CaseInput.model_validate(merged)


def matches_query(record: CaseRecord, q: str) -> bool:
    """Return True when q matches case_id, accused_alias or a section number (ignore case)."""
    needle = q.strip().lower()
    if not needle:
        return True
    if needle in record.case_id.lower() or needle in record.accused_alias.lower():
        return True
    return any(needle in ref.section.lower() for ref in record.sections)


def sort_key(view: CaseView, sort: str) -> tuple[int, int, str]:
    """Sort by days_overdue with None last, then by case_id for a stable order."""
    days = view.result.days_overdue
    if days is None:
        return (1, 0, view.case.case_id)
    primary = -days if sort == "days_overdue_desc" else days
    return (0, primary, view.case.case_id)


def case_id_error(case_id: str) -> str | None:
    """Return a message when a POST case_id breaks the URL-safe rule, else None.

    fullmatch is used because ``$`` also matches before a trailing newline. Only
    POST /api/cases uses this rule; extraction drafts keep their case numbers.
    """
    if not case_id:
        return "case_id cannot be empty."
    if len(case_id) > CASE_ID_MAX_LENGTH:
        return f"case_id must be at most {CASE_ID_MAX_LENGTH} characters."
    if CASE_ID_PATTERN.fullmatch(case_id) is None:
        return "case_id can contain only letters, digits, dot, dash and underscore."
    return None


def application_filename(case_id: str) -> str:
    """Return a header-safe PDF filename for the application Content-Disposition."""
    safe = re.sub(r"[^A-Za-z0-9._-]", "_", case_id).strip("._")[:80] or "case"
    return f"application-{safe}.pdf"


def audit_payload(case_input: CaseInput, result: EligibilityResult) -> dict[str, Any]:
    """Build the immutable audit snapshot: inputs plus the EligibilityResult."""
    return {
        "input": case_input.model_dump(mode="json"),
        "result": result.model_dump(mode="json"),
    }


def write_audit_event(
    session: Session,
    event: str,
    record: CaseRecord,
    case_input: CaseInput,
    result: EligibilityResult,
) -> AuditLog:
    """Append one audit row for this case with the result's engine version and date."""
    return repository.add_audit(
        session,
        event,
        record.id,
        audit_payload(case_input, result),
        result.engine_version,
        result.as_of_date,
    )


def audit_item(row: AuditLog) -> dict[str, Any]:
    """Format an AuditLog row into the shape in docs/api.md section 4."""
    return {
        "id": row.id,
        "event": row.event,
        "actor": row.actor,
        "engine_version": row.engine_version,
        "as_of_date": row.as_of_date,
        "created_at": row.created_at,
        "payload": json.loads(row.payload_json),
    }

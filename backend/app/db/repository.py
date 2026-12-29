"""Database repository for cases, source documents and the audit log (P2-b).

Every function takes a Session as its first argument and converts between the
storage shapes of docs/schema.md (0/1/NULL booleans, JSON text) and the Python
shapes of app.schemas (bool/None, list[SectionRef]). Case rows hold inputs only:
results are never stored (docs/schema.md section 1).
"""

from __future__ import annotations

import json
from datetime import date, datetime
from typing import Any

from sqlmodel import Session, select

from app.db.models import AuditLog, Case, SourceDocument, utc_now_iso
from app.schemas import CaseInput, CaseRecord, SectionRef

__all__ = [
    "CaseExistsError",
    "CaseNotFoundError",
    "NotDemoCaseError",
    "add_audit",
    "create_case",
    "delete_demo_case",
    "get_case",
    "list_audit",
    "list_cases",
    "save_source_document",
    "update_case_inputs",
]


class CaseExistsError(Exception):
    """Raised when create_case gets a case_id that already exists."""


class CaseNotFoundError(Exception):
    """Raised when a case lookup or change names a case that does not exist."""


class NotDemoCaseError(Exception):
    """Raised when delete_demo_case is given a case with is_demo false."""


def _to_db_bool(value: bool | None) -> int | None:
    """Store a Python bool/None as SQLite 1/0/NULL."""
    if value is None:
        return None
    return 1 if value else 0


def _from_db_bool(value: int | None) -> bool | None:
    """Read a SQLite 1/0/NULL boolean column as a Python bool/None."""
    if value is None:
        return None
    return bool(value)


def _sections_to_json(sections: list[SectionRef]) -> str:
    """Serialise the section list into the JSON text stored in sections_json."""
    return json.dumps([section.model_dump() for section in sections])


def _sections_from_json(raw: str) -> list[SectionRef]:
    """Parse sections_json back into validated SectionRef objects."""
    return [SectionRef.model_validate(item) for item in json.loads(raw)]


def _to_record(row: Case) -> CaseRecord:
    """Convert a stored Case row into the public CaseRecord model."""
    return CaseRecord(
        id=row.id,
        case_id=row.case_id,
        accused_alias=row.accused_alias,
        court=row.court,
        fir_number=row.fir_number,
        sections=_sections_from_json(row.sections_json),
        detention_start_date=date.fromisoformat(row.detention_start_date),
        first_time_offender=_from_db_bool(row.first_time_offender),
        delay_by_accused_days=row.delay_by_accused_days,
        other_cases_pending=_from_db_bool(row.other_cases_pending),
        is_demo=bool(row.is_demo),
        source_document_id=row.source_document_id,
        reviewed=bool(row.reviewed),
        created_at=datetime.fromisoformat(row.created_at),
        updated_at=datetime.fromisoformat(row.updated_at),
    )


def _find_row(session: Session, case_id: str) -> Case | None:
    """Return the stored row for a human case number (e.g. DEMO-0001), or None."""
    return session.exec(select(Case).where(Case.case_id == case_id)).first()


def create_case(
    session: Session,
    case_input: CaseInput,
    *,
    is_demo: bool = False,
    source_document_id: str | None = None,
) -> CaseRecord:
    """Insert one case and return it as a CaseRecord. Duplicate case_id is an error."""
    if _find_row(session, case_input.case_id) is not None:
        raise CaseExistsError(f"Case {case_input.case_id} already exists.")
    row = Case(
        case_id=case_input.case_id,
        accused_alias=case_input.accused_alias,
        court=case_input.court,
        fir_number=case_input.fir_number,
        sections_json=_sections_to_json(case_input.sections),
        detention_start_date=case_input.detention_start_date.isoformat(),
        first_time_offender=_to_db_bool(case_input.first_time_offender),
        delay_by_accused_days=case_input.delay_by_accused_days,
        other_cases_pending=_to_db_bool(case_input.other_cases_pending),
        is_demo=1 if is_demo else 0,
        source_document_id=source_document_id,
        reviewed=0,
    )
    session.add(row)
    session.commit()
    session.refresh(row)
    return _to_record(row)


def get_case(session: Session, case_id: str) -> CaseRecord | None:
    """Return one case by its human case number, or None when it does not exist."""
    row = _find_row(session, case_id)
    return _to_record(row) if row is not None else None


def list_cases(session: Session) -> list[CaseRecord]:
    """Return every stored case, ordered by case number."""
    rows = session.exec(select(Case).order_by(Case.case_id)).all()
    return [_to_record(row) for row in rows]


def update_case_inputs(
    session: Session,
    case_id: str,
    case_input: CaseInput,
    *,
    reviewed: bool | None = None,
) -> CaseRecord:
    """Replace the editable inputs of an existing case and bump updated_at.

    case_id itself is the unique key and is not changed by this call. When
    ``reviewed`` is given it is stored too; results are never stored.
    """
    row = _find_row(session, case_id)
    if row is None:
        raise CaseNotFoundError(f"Case {case_id} not found.")
    row.accused_alias = case_input.accused_alias
    row.court = case_input.court
    row.fir_number = case_input.fir_number
    row.sections_json = _sections_to_json(case_input.sections)
    row.detention_start_date = case_input.detention_start_date.isoformat()
    row.first_time_offender = _to_db_bool(case_input.first_time_offender)
    row.delay_by_accused_days = case_input.delay_by_accused_days
    row.other_cases_pending = _to_db_bool(case_input.other_cases_pending)
    if reviewed is not None:
        row.reviewed = 1 if reviewed else 0
    row.updated_at = utc_now_iso()
    session.add(row)
    session.commit()
    session.refresh(row)
    return _to_record(row)


def delete_demo_case(session: Session, case_id: str) -> None:
    """Delete a demo case. Missing case or is_demo false raise clear errors."""
    row = _find_row(session, case_id)
    if row is None:
        raise CaseNotFoundError(f"Case {case_id} not found.")
    if row.is_demo != 1:
        raise NotDemoCaseError(f"Case {case_id} is not a demo case and cannot be deleted.")
    session.delete(row)
    session.commit()


def add_audit(
    session: Session,
    event: str,
    case_ref: str,
    payload: dict[str, Any],
    engine_version: str,
    as_of_date: date | str,
) -> AuditLog:
    """Append one immutable audit row with actor demo-user and return it."""
    as_of = as_of_date.isoformat() if isinstance(as_of_date, date) else as_of_date
    row = AuditLog(
        case_ref=case_ref,
        event=event,
        actor="demo-user",
        payload_json=json.dumps(payload, default=str, sort_keys=True),
        engine_version=engine_version,
        as_of_date=as_of,
    )
    session.add(row)
    session.commit()
    session.refresh(row)
    return row


def list_audit(session: Session, case_ref: str) -> list[AuditLog]:
    """Return the audit rows for one case (cases.id), newest first."""
    statement = (
        select(AuditLog)
        .where(AuditLog.case_ref == case_ref)
        .order_by(AuditLog.created_at.desc(), AuditLog.id.desc())
    )
    return list(session.exec(statement).all())


def save_source_document(
    session: Session,
    *,
    filename: str,
    mime: str,
    sha256: str,
    size_bytes: int,
    extracted_text: str,
    extraction_json: str,
    ocr_backend: str | None = None,
    llm_model: str | None = None,
) -> SourceDocument:
    """Store a source file once per sha256; the same hash returns the existing row."""
    existing = session.exec(select(SourceDocument).where(SourceDocument.sha256 == sha256)).first()
    if existing is not None:
        return existing
    row = SourceDocument(
        filename=filename,
        mime=mime,
        sha256=sha256,
        size_bytes=size_bytes,
        extracted_text=extracted_text,
        extraction_json=extraction_json,
        ocr_backend=ocr_backend,
        llm_model=llm_model,
    )
    session.add(row)
    session.commit()
    session.refresh(row)
    return row

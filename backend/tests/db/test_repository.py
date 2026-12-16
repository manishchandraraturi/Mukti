"""Repository tests for cases, source documents and the audit log (P2-b).

All data here is synthetic: fictional aliases, invented case numbers. The
audit_log UPDATE/DELETE trigger tests already live in tests/db/test_models.py
(test_audit_log_update_aborts, test_audit_log_delete_aborts).
"""

from __future__ import annotations

import json
from datetime import date

import pytest
from sqlmodel import Session, select

from app.db.models import AuditLog, Case, SourceDocument
from app.db.repository import (
    CaseExistsError,
    CaseNotFoundError,
    NotDemoCaseError,
    add_audit,
    create_case,
    delete_demo_case,
    get_case,
    list_audit,
    list_cases,
    save_source_document,
    update_case_inputs,
)
from app.schemas import CaseInput, CaseRecord, SectionRef


def make_input(**overrides) -> CaseInput:
    """Return a valid CaseInput; tests override only the field they test."""
    values = {
        "case_id": "TEST-0001",
        "accused_alias": "Accused T (fictional)",
        "court": "District Court (fictional)",
        "fir_number": "FIR 0001/2026 (fictional)",
        "sections": [SectionRef(act="IPC", section="379")],
        "detention_start_date": date(2026, 1, 10),
        "first_time_offender": True,
        "delay_by_accused_days": 0,
        "other_cases_pending": False,
    }
    values.update(overrides)
    return CaseInput(**values)


def make_document_kwargs(**overrides) -> dict:
    """Return valid keyword arguments for save_source_document."""
    values = {
        "filename": "order_01.txt",
        "mime": "text/plain",
        "sha256": "a" * 64,
        "size_bytes": 120,
        "extracted_text": "FICTIONAL SAMPLE",
        "extraction_json": "{}",
        "ocr_backend": None,
        "llm_model": None,
    }
    values.update(overrides)
    return values


def test_create_and_get_case_round_trips(session: Session) -> None:
    """create_case returns a CaseRecord and stores 0/1 booleans and sections JSON."""
    created = create_case(session, make_input(), is_demo=True)
    assert isinstance(created, CaseRecord)
    assert created.case_id == "TEST-0001"
    assert created.accused_alias == "Accused T (fictional)"
    assert created.sections == [SectionRef(act="IPC", section="379")]
    assert created.detention_start_date == date(2026, 1, 10)
    assert created.first_time_offender is True
    assert created.other_cases_pending is False
    assert created.is_demo is True
    assert created.reviewed is False
    assert created.delay_by_accused_days == 0

    raw = session.exec(select(Case).where(Case.case_id == "TEST-0001")).one()
    assert raw.first_time_offender == 1
    assert raw.other_cases_pending == 0
    assert raw.is_demo == 1
    assert json.loads(raw.sections_json) == [{"act": "IPC", "section": "379"}]

    fetched = get_case(session, "TEST-0001")
    assert fetched == created


def test_unknown_bool_flags_round_trip_as_none(session: Session) -> None:
    """NULL boolean columns come back as None, never guessed."""
    created = create_case(
        session,
        make_input(first_time_offender=None, other_cases_pending=None),
    )
    assert created.first_time_offender is None
    assert created.other_cases_pending is None
    raw = session.exec(select(Case)).one()
    assert raw.first_time_offender is None
    assert raw.other_cases_pending is None


def test_get_missing_case_returns_none(session: Session) -> None:
    """get_case returns None for an unknown case number."""
    assert get_case(session, "NO-SUCH-CASE") is None


def test_list_cases_returns_all_records(session: Session) -> None:
    """list_cases returns every stored case as CaseRecord, ordered by case_id."""
    create_case(session, make_input(case_id="TEST-0002"))
    create_case(session, make_input(case_id="TEST-0001"))
    records = list_cases(session)
    assert [record.case_id for record in records] == ["TEST-0001", "TEST-0002"]
    assert all(isinstance(record, CaseRecord) for record in records)


def test_update_case_inputs_changes_fields(session: Session) -> None:
    """update_case_inputs replaces the inputs and converts values back to storage form."""
    create_case(session, make_input())
    updated = update_case_inputs(
        session,
        "TEST-0001",
        make_input(
            accused_alias="Accused U (fictional)",
            sections=[SectionRef(act="IPC", section="420")],
            detention_start_date=date(2025, 12, 1),
            first_time_offender=False,
            delay_by_accused_days=15,
            other_cases_pending=None,
        ),
    )
    assert updated.accused_alias == "Accused U (fictional)"
    assert updated.sections == [SectionRef(act="IPC", section="420")]
    assert updated.detention_start_date == date(2025, 12, 1)
    assert updated.first_time_offender is False
    assert updated.delay_by_accused_days == 15
    assert updated.other_cases_pending is None

    raw = session.exec(select(Case).where(Case.case_id == "TEST-0001")).one()
    assert raw.first_time_offender == 0
    assert raw.other_cases_pending is None
    assert raw.delay_by_accused_days == 15


def test_update_missing_case_raises(session: Session) -> None:
    """update_case_inputs raises CaseNotFoundError for a missing case."""
    with pytest.raises(CaseNotFoundError):
        update_case_inputs(session, "NO-SUCH-CASE", make_input())


def test_duplicate_case_id_raises_and_keeps_one_row(session: Session) -> None:
    """create_case raises CaseExistsError on a duplicate case_id."""
    create_case(session, make_input())
    with pytest.raises(CaseExistsError):
        create_case(session, make_input(accused_alias="Accused V (fictional)"))
    assert len(session.exec(select(Case)).all()) == 1


def test_delete_demo_case_removes_it(session: Session) -> None:
    """delete_demo_case removes a case whose is_demo is true."""
    create_case(session, make_input(), is_demo=True)
    delete_demo_case(session, "TEST-0001")
    assert get_case(session, "TEST-0001") is None


def test_delete_non_demo_case_refused(session: Session) -> None:
    """delete_demo_case raises NotDemoCaseError when is_demo is false."""
    create_case(session, make_input(), is_demo=False)
    with pytest.raises(NotDemoCaseError):
        delete_demo_case(session, "TEST-0001")
    assert get_case(session, "TEST-0001") is not None


def test_delete_missing_case_raises(session: Session) -> None:
    """delete_demo_case raises CaseNotFoundError for a missing case."""
    with pytest.raises(CaseNotFoundError):
        delete_demo_case(session, "NO-SUCH-CASE")


def test_save_source_document_same_sha256_returns_existing(session: Session) -> None:
    """The same sha256 saved twice returns the first row and stores one row."""
    first = save_source_document(session, **make_document_kwargs())
    second = save_source_document(session, **make_document_kwargs(filename="order_01_copy.txt"))
    assert second.id == first.id
    assert second.filename == "order_01.txt"
    rows = session.exec(select(SourceDocument)).all()
    assert len(rows) == 1


def test_add_audit_writes_demo_user_and_payload(session: Session) -> None:
    """add_audit stores actor demo-user, ISO as_of_date and JSON payload."""
    row = add_audit(
        session,
        "CREATED",
        "case-uuid-1",
        {"inputs": {"case_id": "TEST-0001"}},
        "mukti-rules-1.0.0",
        date(2026, 12, 15),
    )
    assert row.actor == "demo-user"
    assert row.event == "CREATED"
    assert row.case_ref == "case-uuid-1"
    assert row.engine_version == "mukti-rules-1.0.0"
    assert row.as_of_date == "2026-12-15"
    assert json.loads(row.payload_json) == {"inputs": {"case_id": "TEST-0001"}}


def test_list_audit_returns_newest_first_for_one_case(session: Session) -> None:
    """list_audit filters by case_ref and returns the newest row first."""
    for event in ("CREATED", "EDITED", "CALCULATED"):
        add_audit(
            session, event, "case-uuid-1", {"event": event}, "mukti-rules-1.0.0", "2026-12-15"
        )
    add_audit(session, "CREATED", "case-uuid-2", {"other": True}, "mukti-rules-1.0.0", "2026-12-15")

    rows = list_audit(session, "case-uuid-1")
    assert [row.event for row in rows] == ["CALCULATED", "EDITED", "CREATED"]
    assert all(isinstance(row, AuditLog) for row in rows)
    assert len(list_audit(session, "case-uuid-2")) == 1

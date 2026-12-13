"""Integrity tests for the tables in docs/schema.md section 2.

Each test proves one rule from docs/schema.md section 3 at the database layer.
The data below is synthetic (fictional aliases, invented case numbers).
"""

from __future__ import annotations

import pytest
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select

from app.db.models import AuditLog, Case, SourceDocument


def build_case(**overrides) -> Case:
    """Return a valid demo case; tests override only the field they test."""
    values = {
        "case_id": "DEMO-9001",
        "accused_alias": "Accused Q (fictional)",
        "court": None,
        "fir_number": None,
        "sections_json": '[{"act": "IPC", "section": "379"}]',
        "detention_start_date": "2026-01-10",
        "first_time_offender": 1,
        "delay_by_accused_days": 0,
        "other_cases_pending": 0,
        "is_demo": 1,
        "reviewed": 0,
    }
    values.update(overrides)
    return Case(**values)


def build_document(**overrides) -> SourceDocument:
    """Return a valid source document; tests override only the field they test."""
    values = {
        "filename": "order_99.txt",
        "mime": "text/plain",
        "sha256": "a" * 64,
        "size_bytes": 120,
        "extracted_text": "FICTIONAL SAMPLE",
        "extraction_json": "{}",
        "ocr_backend": None,
        "llm_model": None,
    }
    values.update(overrides)
    return SourceDocument(**values)


def test_valid_case_and_defaults_persist(session: Session) -> None:
    """A valid case saves, and the server defaults land as written in the DDL."""
    session.add(build_case(is_demo=0, delay_by_accused_days=0, reviewed=0))
    session.commit()

    stored = session.exec(select(Case)).one()
    assert stored.case_id == "DEMO-9001"
    assert stored.is_demo == 0
    assert stored.delay_by_accused_days == 0
    assert stored.created_at and stored.updated_at


def test_duplicate_case_id_fails(session: Session) -> None:
    """case_id is UNIQUE: the second insert raises IntegrityError."""
    session.add(build_case(case_id="DEMO-9002"))
    session.commit()

    session.add(build_case(case_id="DEMO-9002"))
    with pytest.raises(IntegrityError):
        session.commit()
    session.rollback()


def test_negative_delay_rejected(session: Session) -> None:
    """CHECK delay_by_accused_days >= 0 rejects -1."""
    session.add(build_case(delay_by_accused_days=-1))
    with pytest.raises(IntegrityError):
        session.commit()
    session.rollback()


@pytest.mark.parametrize("column", ["first_time_offender", "other_cases_pending", "is_demo"])
def test_boolean_column_rejects_value_two(session: Session, column: str) -> None:
    """The 0/1 boolean columns accept only 0, 1 or NULL, so 2 is rejected."""
    session.add(build_case(**{column: 2}))
    with pytest.raises(IntegrityError):
        session.commit()
    session.rollback()


def test_boolean_column_accepts_null(session: Session) -> None:
    """NULL means unknown for first_time_offender and other_cases_pending."""
    session.add(build_case(first_time_offender=None, other_cases_pending=None))
    session.commit()

    stored = session.exec(select(Case)).one()
    assert stored.first_time_offender is None
    assert stored.other_cases_pending is None


def test_same_sha256_twice_fails(session: Session) -> None:
    """sha256 is UNIQUE: storing the same file hash twice raises IntegrityError."""
    session.add(build_document())
    session.commit()

    session.add(build_document(filename="order_98.txt"))
    with pytest.raises(IntegrityError):
        session.commit()
    session.rollback()


def test_zero_size_document_rejected(session: Session) -> None:
    """CHECK size_bytes > 0 rejects an empty file."""
    session.add(build_document(size_bytes=0))
    with pytest.raises(IntegrityError):
        session.commit()
    session.rollback()


def build_audit_row() -> AuditLog:
    """Return one valid audit row."""
    return AuditLog(
        case_ref="0f0e6a1c-0000-4000-8000-000000000001",
        event="CREATED",
        payload_json='{"inputs": {}}',
        engine_version="mukti-rules-1.0.0",
        as_of_date="2026-12-12",
    )


def test_audit_log_update_aborts(session: Session) -> None:
    """The BEFORE UPDATE trigger aborts any change to an audit row."""
    session.add(build_audit_row())
    session.commit()

    with pytest.raises(IntegrityError, match="audit_log is immutable"):
        session.execute(
            AuditLog.__table__.update().values(actor="someone-else"),
        )
        session.commit()
    session.rollback()

    stored = session.exec(select(AuditLog)).one()
    assert stored.actor == "demo-user"


def test_audit_log_delete_aborts(session: Session) -> None:
    """The BEFORE DELETE trigger aborts any delete on an audit row."""
    session.add(build_audit_row())
    session.commit()

    with pytest.raises(IntegrityError, match="audit_log is immutable"):
        session.execute(AuditLog.__table__.delete())
        session.commit()
    session.rollback()

    assert len(session.exec(select(AuditLog)).all()) == 1


def test_audit_log_rejects_unknown_event(session: Session) -> None:
    """CHECK event IN (...) rejects an event name outside the five documented ones."""
    row = build_audit_row()
    row.event = "DELETED"
    session.add(row)
    with pytest.raises(IntegrityError):
        session.commit()
    session.rollback()

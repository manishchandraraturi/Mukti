"""Tests for the schema contract in docs/architecture.md section 6.

These prove the boundary rules the Pydantic layer owns. The future-start-date
check is deliberately absent: docs/schema.md section 3 keeps it in the API.
"""

from __future__ import annotations

from datetime import date, datetime

import pytest
from pydantic import ValidationError

from app.schemas import (
    ENGINE_VERSION,
    CaseInput,
    CaseRecord,
    ExtractedField,
    ExtractionResult,
    SectionRef,
)


def build_input(**overrides) -> dict:
    """Return valid CaseInput values; tests override only the field they test."""
    values = {
        "case_id": "DEMO-9001",
        "accused_alias": "Accused Q (fictional)",
        "sections": [{"act": "IPC", "section": "379"}],
        "detention_start_date": date(2026, 1, 10),
    }
    values.update(overrides)
    return values


def test_engine_version_constant() -> None:
    """The contract exposes the documented engine version."""
    assert ENGINE_VERSION == "mukti-rules-1.0.0"


def test_empty_sections_rejected() -> None:
    """sections has min length 1, so an empty list is a validation error."""
    with pytest.raises(ValidationError):
        CaseInput(**build_input(sections=[]))


def test_negative_delay_rejected() -> None:
    """delay_by_accused_days has ge=0."""
    with pytest.raises(ValidationError):
        CaseInput(**build_input(delay_by_accused_days=-5))


def test_unknown_values_stay_null() -> None:
    """Unknown first-time and other-cases flags are None, never guessed."""
    case = CaseInput(**build_input())
    assert case.first_time_offender is None
    assert case.other_cases_pending is None
    assert case.delay_by_accused_days == 0


def test_unknown_act_rejected() -> None:
    """Act is a closed literal: BNS or IPC only."""
    with pytest.raises(ValidationError):
        SectionRef(act="IPC-1860", section="379")  # type: ignore[arg-type]


def test_future_start_date_is_allowed_here() -> None:
    """The schema does not check the future start date; the API does (FUTURE_START_DATE)."""
    case = CaseInput(**build_input(detention_start_date=date(2099, 1, 1)))
    assert case.detention_start_date == date(2099, 1, 1)


def test_case_record_defaults() -> None:
    """Stored-case defaults match the cases table defaults."""
    record = CaseRecord(
        id="0f0e6a1c-0000-4000-8000-000000000001",
        case_id="DEMO-9001",
        accused_alias="Accused Q (fictional)",
        sections=[SectionRef(act="IPC", section="379")],
        detention_start_date=date(2026, 1, 10),
        created_at=datetime(2026, 1, 10, 9, 0, 0),
        updated_at=datetime(2026, 1, 10, 9, 0, 0),
    )
    assert record.is_demo is False
    assert record.reviewed is False
    assert record.delay_by_accused_days == 0


def test_extraction_result_missing_field_confidence_zero() -> None:
    """A missing extraction is null with confidence 0 and source 'missing'."""
    field = ExtractedField(value=None, confidence=0.0, source="missing")
    result = ExtractionResult(
        fields={"detention_start_date": field},
        case_draft={"detention_start_date": None},
        text="FICTIONAL SAMPLE",
        source_document_id=None,
        ocr={"backend": None, "status": "not_needed"},
        ai={"status": "disabled", "model": None},
        warnings=[],
    )
    assert result.fields["detention_start_date"].confidence == 0.0
    assert result.fields["detention_start_date"].value is None

"""Pure tests for app.pdf.application.build_application_pdf (P6-c)."""

from __future__ import annotations

from datetime import UTC, date, datetime
from io import BytesIO

import pytest
from pypdf import PdfReader

from app.api.routes_cases_helpers import record_to_input
from app.engine.rules import calculate_eligibility
from app.pdf.application import (
    FOOTER_TEXT,
    ApplicationNotAvailableError,
    build_application_pdf,
)
from app.schemas import CaseRecord, EligibilityResult, Reason, SectionRef, WorkingStep

TODAY = date(2026, 12, 31)
BASE_TS = datetime(2026, 1, 1, tzinfo=UTC)


def _record(**overrides: object) -> CaseRecord:
    """Return a fictional CaseRecord that is OVERDUE on TODAY (IPC 379, 3 years)."""
    data: dict[str, object] = {
        "id": "uuid-pdf-1",
        "case_id": "CASE-PDF-1",
        "accused_alias": "Accused P (fictional)",
        "court": "Court of Test (fictional)",
        "fir_number": "FIR 1/2026 (fictional)",
        "sections": [SectionRef(act="IPC", section="379")],
        "detention_start_date": date(2020, 1, 1),
        "first_time_offender": True,
        "delay_by_accused_days": 0,
        "other_cases_pending": False,
        "is_demo": True,
        "reviewed": False,
        "created_at": BASE_TS,
        "updated_at": BASE_TS,
    }
    data.update(overrides)
    return CaseRecord(**data)


def _result(record: CaseRecord) -> EligibilityResult:
    """Compute the eligibility result for the record on the fixed test date."""
    return calculate_eligibility(record_to_input(record), today=TODAY)


def _pages(pdf_bytes: bytes) -> list[str]:
    """Extract the text of every page with pypdf."""
    reader = PdfReader(BytesIO(pdf_bytes))
    return [page.extract_text() or "" for page in reader.pages]


def test_overdue_pdf_contains_required_content() -> None:
    """The OVERDUE PDF has header, title, parties, facts, steps, prayer and footer."""
    record = _record()
    result = _result(record)
    assert result.status == "OVERDUE"
    assert result.eligible_date is not None

    pdf_bytes = build_application_pdf(record, result)
    assert pdf_bytes.startswith(b"%PDF")
    pages = _pages(pdf_bytes)
    text = "\n".join(pages)

    assert "DRAFT" in text
    assert "Before: Court of Test (fictional)" in text
    assert text.count("Court of Test (fictional)") == 1
    assert "APPLICATION UNDER SECTION 479(3) OF THE BHARATIYA NAGARIK SURAKSHA SANHITA, 2023" in (
        text
    )
    assert "Applicant: The Superintendent, <jail to be filled>" in text
    assert "In re: Accused P (fictional), Case CASE-PDF-1" in text
    assert "Sections" in text and "IPC 379" in text
    assert "Detention start" in text and "2020-01-01" in text
    assert "Delay by accused (days)" in text
    assert "First-time offender" in text and "Yes" in text
    assert "Threshold" in text and "One-third" in text
    assert "Eligible date" in text and result.eligible_date.isoformat() in text
    assert "Days overdue" in text and str(result.days_overdue) in text
    assert "Calculation steps" in text
    for step in result.working:
        assert f"{step.step}." in text
    assert "Prayer" in text
    assert "consider the release" in text.lower()
    assert "must be released" not in text.lower()
    assert "Signature:" in text
    assert FOOTER_TEXT in pages[0]


def test_footer_appears_on_every_page() -> None:
    """A multi-page application carries the DRAFT footer on every page."""
    record = _record()
    result = _result(record)
    long_working = [
        WorkingStep(step=index + 1, text="Detail line for a long calculation step. " * 3)
        for index in range(80)
    ]
    long_result = result.model_copy(update={"working": long_working})

    pdf_bytes = build_application_pdf(record, long_result)
    pages = _pages(pdf_bytes)
    assert len(pages) > 1
    for page_text in pages:
        assert FOOTER_TEXT in page_text


def test_needs_review_banner_reasons_and_unknown_values() -> None:
    """NEEDS_REVIEW shows REVIEW REQUIRED, every reason and 'Not known' for None."""
    record = _record(
        court=None,
        first_time_offender=None,
        other_cases_pending=None,
    )
    computed = _result(record)
    assert computed.status == "NEEDS_REVIEW"
    result = computed.model_copy(
        update={
            "threshold": None,
            "eligible_date": None,
            "days_overdue": None,
        }
    )

    text = "\n".join(_pages(build_application_pdf(record, result)))
    assert "REVIEW REQUIRED" in text
    assert "provisional" in text.lower()
    reason_codes = {reason.code for reason in computed.reasons}
    assert "FIRST_TIME_UNKNOWN" in reason_codes
    assert "OTHER_CASES_UNKNOWN" in reason_codes
    for reason in computed.reasons:
        assert reason.code in text
    assert "Not known" in text
    assert "Before: [to be filled]" in text


def test_not_eligible_result_is_refused() -> None:
    """A NOT_ELIGIBLE result (life or death offence) raises a clear error."""
    record = _record(sections=[SectionRef(act="IPC", section="302")])
    result = _result(record)
    assert result.status == "NOT_ELIGIBLE"
    with pytest.raises(ApplicationNotAvailableError, match="NOT_ELIGIBLE"):
        build_application_pdf(record, result)


def test_not_yet_result_is_refused() -> None:
    """A NOT_YET result raises ApplicationNotAvailableError."""
    record = _record(delay_by_accused_days=5000)
    result = _result(record)
    assert result.status == "NOT_YET"
    with pytest.raises(ApplicationNotAvailableError, match="NOT_YET"):
        build_application_pdf(record, result)


def test_markup_in_user_text_is_escaped() -> None:
    """Markup in alias, court, case id, sections, reasons and working is escaped."""
    payload = "<b>x</b> & <script>"
    record = _record(
        case_id="CASE-ESC-1",
        accused_alias=payload,
        court="<i>Court</i> & Co",
        sections=[SectionRef(act="IPC", section="379")],
        first_time_offender=None,
    )
    computed = _result(record)
    assert computed.status == "NEEDS_REVIEW"
    result = computed.model_copy(
        update={
            "reasons": [Reason(code="FIRST_TIME_UNKNOWN", message=f"Reason with {payload} inside")],
            "working": [
                WorkingStep(step=1, text=f"Step with {payload} inside"),
            ],
        }
    )

    pdf_bytes = build_application_pdf(record, result)
    assert pdf_bytes.startswith(b"%PDF")
    text = "\n".join(_pages(pdf_bytes))
    assert payload in text
    assert "Reason with <b>x</b> & <script> inside" in text
    assert "Step with <b>x</b> & <script> inside" in text
    assert "Before: <i>Court</i> & Co" in text
    assert "&lt;" not in text
    assert "&amp;" not in text

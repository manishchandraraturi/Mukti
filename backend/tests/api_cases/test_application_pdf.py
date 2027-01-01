"""Tests for GET /api/cases/{case_id}/application.pdf (P6-c)."""

from __future__ import annotations

from io import BytesIO

from conftest import assert_error, make_input
from fastapi.testclient import TestClient
from pypdf import PdfReader

from app.pdf.application import FOOTER_TEXT


def _create(client: TestClient, case_id: str, **overrides: object) -> dict:
    """POST a new fictional case and return its CaseView body."""
    resp = client.post("/api/cases", json={"input": make_input(case_id, **overrides)})
    assert resp.status_code == 201
    return resp.json()


def _pdf_text(content: bytes) -> str:
    """Extract all text from PDF bytes with pypdf."""
    reader = PdfReader(BytesIO(content))
    return "\n".join(page.extract_text() or "" for page in reader.pages)


def _audit_events(client: TestClient, case_id: str) -> list[str]:
    """Return the audit events for one case, newest first."""
    resp = client.get(f"/api/cases/{case_id}/audit")
    assert resp.status_code == 200
    return [item["event"] for item in resp.json()["items"]]


def test_pdf_route_returns_pdf_with_case_number_and_eligible_date(client: TestClient) -> None:
    """An OVERDUE case returns a PDF with its case number, eligible date and footer."""
    view = _create(client, "CASE-PDF-OK", detention_start_date="2020-01-01")
    assert view["result"]["status"] == "OVERDUE"
    eligible = view["result"]["eligible_date"]
    assert eligible is not None

    resp = client.get("/api/cases/CASE-PDF-OK/application.pdf")
    assert resp.status_code == 200
    assert resp.headers["content-type"].startswith("application/pdf")
    assert (
        resp.headers["content-disposition"] == 'attachment; filename="application-CASE-PDF-OK.pdf"'
    )
    assert resp.content.startswith(b"%PDF")

    text = _pdf_text(resp.content)
    assert "CASE-PDF-OK" in text
    assert eligible in text
    assert "DRAFT" in text
    assert FOOTER_TEXT in text
    assert "must be released" not in text.lower()
    assert _audit_events(client, "CASE-PDF-OK")[0] == "APPLICATION_GENERATED"


def test_pdf_route_needs_review_banner_and_reason_code(client: TestClient) -> None:
    """A NEEDS_REVIEW case returns a PDF with the REVIEW REQUIRED banner and reasons."""
    view = _create(client, "CASE-PDF-REV", first_time_offender=None)
    assert view["result"]["status"] == "NEEDS_REVIEW"

    resp = client.get("/api/cases/CASE-PDF-REV/application.pdf")
    assert resp.status_code == 200
    text = _pdf_text(resp.content)
    assert "REVIEW REQUIRED" in text
    assert "FIRST_TIME_UNKNOWN" in text
    assert "provisional" in text.lower()
    assert FOOTER_TEXT in text
    assert _audit_events(client, "CASE-PDF-REV")[0] == "APPLICATION_GENERATED"


def test_pdf_route_same_day_negative_and_other_statuses_refused(client: TestClient) -> None:
    """NOT_ELIGIBLE and NOT_YET cases are refused with 409 APPLICATION_NOT_AVAILABLE."""
    not_eligible = _create(
        client,
        "CASE-PDF-NE",
        sections=[{"act": "IPC", "section": "302"}],
    )
    assert not_eligible["result"]["status"] == "NOT_ELIGIBLE"
    refused = client.get("/api/cases/CASE-PDF-NE/application.pdf")
    error = assert_error(refused, 409, "APPLICATION_NOT_AVAILABLE")
    assert "NOT_ELIGIBLE" in error["message"]
    assert _audit_events(client, "CASE-PDF-NE") == ["CALCULATED", "CREATED"]

    not_yet = _create(client, "CASE-PDF-NY", delay_by_accused_days=5000)
    assert not_yet["result"]["status"] == "NOT_YET"
    refused_ny = client.get("/api/cases/CASE-PDF-NY/application.pdf")
    assert_error(refused_ny, 409, "APPLICATION_NOT_AVAILABLE")


def test_pdf_route_missing_case_returns_404(client: TestClient) -> None:
    """An unknown case returns 404 NOT_FOUND for the PDF route."""
    resp = client.get("/api/cases/NOPE-9999/application.pdf")
    assert_error(resp, 404, "NOT_FOUND")


def test_pdf_route_escapes_markup_in_alias_and_court(client: TestClient) -> None:
    """Markup in user fields is rendered as literal text, not reportlab markup."""
    payload = "<b>x</b> & <script>"
    _create(
        client,
        "CASE-PDF-ESC",
        detention_start_date="2020-01-01",
        accused_alias=payload,
        court="<i>Court</i> & Co",
    )
    resp = client.get("/api/cases/CASE-PDF-ESC/application.pdf")
    assert resp.status_code == 200
    text = _pdf_text(resp.content)
    assert payload in text
    assert "IN THE COURT OF <i>Court</i> & Co" in text
    assert "&lt;" not in text
    assert "&amp;" not in text

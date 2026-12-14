"""Tests for POST /api/analyze, POST /api/calculate, error envelopes, and rate limiting."""

from __future__ import annotations

import io
from datetime import timedelta

import pytest
from fastapi.testclient import TestClient
from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

from app.api.routes_analyze import limiter
from app.engine.term_math import today_in_kolkata
from app.main import app

SAMPLE_ORDER = (
    "FICTIONAL SAMPLE\n"
    "In the Court of Chief Judicial Magistrate, Pune.\n"
    "Bail Application No. BA-310/2026\n"
    "In re: Accused A (fictional)\n"
    "FIR No. 88/2025 u/s 379 IPC.\n"
    "The accused was arrested on 10/01/2025 and is a first-time offender.\n"
    "No other case is pending.\n"
)


def _build_digital_pdf(text: str) -> bytes:
    """Create a valid in-memory digital PDF with an embedded text stream."""
    writer = PdfWriter()
    page = writer.add_blank_page(width=595, height=842)
    font_dict = DictionaryObject(
        {
            NameObject("/Type"): NameObject("/Font"),
            NameObject("/Subtype"): NameObject("/Type1"),
            NameObject("/BaseFont"): NameObject("/Helvetica"),
        },
    )
    font_ref = writer._add_object(font_dict)
    page[NameObject("/Resources")] = DictionaryObject(
        {NameObject("/Font"): DictionaryObject({NameObject("/F1"): font_ref})},
    )
    escaped = text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
    lines = escaped.splitlines() or [""]
    commands = ["BT", "/F1 11 Tf", "50 780 Td", "14 TL"]
    for idx, line in enumerate(lines):
        commands.append(f"({line}) Tj" if idx == 0 else f"T* ({line}) Tj")
    commands.append("ET")

    stream = DecodedStreamObject()
    stream.set_data("\n".join(commands).encode("latin-1"))
    page[NameObject("/Contents")] = writer._add_object(stream)
    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


@pytest.fixture(autouse=True)
def _reset_env_and_limiter(monkeypatch: pytest.MonkeyPatch) -> None:
    """Reset rate-limit storage and isolate environment per test."""
    limiter.reset()
    monkeypatch.delenv("ACCESS_PASSCODE", raising=False)
    monkeypatch.setenv("AI_EXTRACTION_ENABLED", "false")
    monkeypatch.setenv("OCR_BACKEND", "off")
    monkeypatch.setenv("MAX_UPLOAD_MB", "10")


@pytest.fixture
def client() -> TestClient:
    """Provide a FastAPI TestClient."""
    return TestClient(app)


def test_analyze_json_text_with_preview(client: TestClient) -> None:
    """POST /api/analyze with JSON text returns extraction and non-null EligibilityResult."""
    resp = client.post("/api/analyze", json={"text": SAMPLE_ORDER})
    assert resp.status_code == 200
    body = resp.json()
    assert body["extraction"]["ai"]["status"] == "disabled"
    assert body["extraction"]["case_draft"]["case_id"] == "BA-310/2026"
    assert body["preview"] is not None
    assert body["preview"]["engine_version"] == "mukti-rules-1.0.0"
    assert body["preview"]["threshold"] == "ONE_THIRD"


def test_analyze_json_missing_date_returns_null_preview(client: TestClient) -> None:
    """POST /api/analyze returns preview=None when detention_start_date is missing."""
    resp = client.post("/api/analyze", json={"text": "FICTIONAL SAMPLE\nu/s 379 IPC\n"})
    assert resp.status_code == 200
    body = resp.json()
    assert body["extraction"]["case_draft"]["detention_start_date"] is None
    assert body["preview"] is None


def test_analyze_multipart_txt_and_pdf(client: TestClient) -> None:
    """POST /api/analyze accepts multipart .txt and digital .pdf uploads."""
    txt_resp = client.post(
        "/api/analyze",
        files={"file": ("order.txt", SAMPLE_ORDER.encode("utf-8"), "text/plain")},
    )
    assert txt_resp.status_code == 200
    assert txt_resp.json()["preview"] is not None

    pdf_bytes = _build_digital_pdf(SAMPLE_ORDER)
    pdf_resp = client.post(
        "/api/analyze",
        files={"file": ("order.pdf", pdf_bytes, "application/pdf")},
    )
    assert pdf_resp.status_code == 200
    assert pdf_resp.json()["extraction"]["ocr"] == {"backend": "pypdf", "status": "ok"}
    assert pdf_resp.json()["preview"] is not None


def test_analyze_rejects_wrong_magic_bytes_and_oversized(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Wrong magic bytes -> 415 UNSUPPORTED_FILE; oversized -> 413 FILE_TOO_LARGE."""
    exe_resp = client.post(
        "/api/analyze",
        files={"file": ("order.pdf", b"MZ\x90\x00\x03\x00\x00\x00", "application/pdf")},
    )
    assert exe_resp.status_code == 415
    assert exe_resp.json()["error"]["code"] == "UNSUPPORTED_FILE"

    monkeypatch.setenv("MAX_UPLOAD_MB", "1")
    big_bytes = b"A" * (1024 * 1024 + 1)
    big_resp = client.post(
        "/api/analyze",
        files={"file": ("large.txt", big_bytes, "text/plain")},
    )
    assert big_resp.status_code == 413
    assert big_resp.json()["error"]["code"] == "FILE_TOO_LARGE"


def test_analyze_png_when_ocr_off_returns_503(client: TestClient) -> None:
    """Multipart PNG upload when OCR_BACKEND=off returns 503 OCR_NOT_CONFIGURED."""
    png_bytes = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"
    resp = client.post(
        "/api/analyze",
        files={"file": ("scan.png", png_bytes, "image/png")},
    )
    assert resp.status_code == 503
    assert resp.json()["error"]["code"] == "OCR_NOT_CONFIGURED"


def test_calculate_valid_and_negative_cases(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """POST /api/calculate returns result and rejects future dates, empty sections, bad auth."""
    valid_payload = {
        "case_id": "X-1",
        "accused_alias": "Accused A (fictional)",
        "sections": [{"act": "IPC", "section": "379"}],
        "detention_start_date": "2025-01-10",
        "first_time_offender": True,
        "delay_by_accused_days": 0,
        "other_cases_pending": False,
    }
    ok_resp = client.post("/api/calculate", json=valid_payload)
    assert ok_resp.status_code == 200
    ok_body = ok_resp.json()
    assert ok_body["engine_version"] == "mukti-rules-1.0.0"
    assert len(ok_body["working"]) >= 3

    future_date = (today_in_kolkata() + timedelta(days=5)).isoformat()
    future_resp = client.post(
        "/api/calculate",
        json={**valid_payload, "detention_start_date": future_date},
    )
    assert future_resp.status_code == 422
    assert future_resp.json()["error"]["code"] == "FUTURE_START_DATE"

    empty_sec_resp = client.post("/api/calculate", json={**valid_payload, "sections": []})
    assert empty_sec_resp.status_code == 422
    assert empty_sec_resp.json()["error"]["code"] == "VALIDATION_ERROR"

    monkeypatch.setenv("ACCESS_PASSCODE", "top-secret")
    unauth_resp = client.post("/api/calculate", json=valid_payload)
    assert unauth_resp.status_code == 401
    assert unauth_resp.json()["error"]["code"] == "UNAUTHORIZED"

    auth_ok_resp = client.post(
        "/api/calculate",
        json=valid_payload,
        headers={"X-Access-Passcode": "top-secret"},
    )
    assert auth_ok_resp.status_code == 200


def test_analyze_rate_limit_returns_429(client: TestClient) -> None:
    """Exceeding 10/minute on POST /api/analyze returns 429 RATE_LIMITED in canonical envelope."""
    for _ in range(10):
        resp = client.post("/api/analyze", json={"text": "FICTIONAL SAMPLE\nu/s 379 IPC\n"})
        assert resp.status_code == 200

    limited = client.post("/api/analyze", json={"text": "FICTIONAL SAMPLE\nu/s 379 IPC\n"})
    assert limited.status_code == 429
    assert limited.json()["error"]["code"] == "RATE_LIMITED"

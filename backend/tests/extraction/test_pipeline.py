"""Tests for magic-byte detection, pypdf text layer, and offline extract_case pipeline."""

from __future__ import annotations

import io

import pytest
from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

from app.extraction.errors import (
    FileTooLargeError,
    OcrNotConfiguredError,
    UnsupportedFileError,
)
from app.extraction.pipeline import CASE_INPUT_KEYS, extract_case

SAMPLE_ORDER_TEXT = (
    "FICTIONAL SAMPLE\n"
    "In the Court of Chief Judicial Magistrate, Pune.\n"
    "Bail Application No. BA-210/2026\n"
    "In re: Accused A (fictional)\n"
    "FIR No. 88/2025 u/s 379 IPC.\n"
    "The accused was arrested on 10/01/2026 and is a first-time offender.\n"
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
        if idx == 0:
            commands.append(f"({line}) Tj")
        else:
            commands.append(f"T* ({line}) Tj")
    commands.append("ET")

    stream = DecodedStreamObject()
    stream.set_data("\n".join(commands).encode("latin-1"))
    page[NameObject("/Contents")] = writer._add_object(stream)

    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


def _build_blank_pdf() -> bytes:
    """Create an in-memory PDF with a blank page (< 50 chars) simulating a scan."""
    writer = PdfWriter()
    writer.add_blank_page(width=595, height=842)
    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


def test_extract_case_offline_str_and_txt_bytes(monkeypatch: pytest.MonkeyPatch) -> None:
    """Offline extraction works with AI_EXTRACTION_ENABLED=false and no API key."""
    monkeypatch.setenv("AI_EXTRACTION_ENABLED", "false")
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)

    for payload in (SAMPLE_ORDER_TEXT, SAMPLE_ORDER_TEXT.encode("utf-8")):
        result = extract_case(payload)
        assert result.ai == {"status": "disabled", "model": None}
        assert result.ocr == {"backend": None, "status": "not_needed"}
        assert tuple(result.fields.keys()) == CASE_INPUT_KEYS
        assert result.case_draft["case_id"] == "BA-210/2026"
        assert result.case_draft["detention_start_date"] == "2026-01-10"
        assert result.case_draft["first_time_offender"] is True
        assert result.case_draft["other_cases_pending"] is False
        assert result.case_draft["delay_by_accused_days"] == 0
        assert result.fields["delay_by_accused_days"].source == "default"
        assert result.fields["delay_by_accused_days"].confidence == 0.5


def test_extract_case_ai_not_configured(monkeypatch: pytest.MonkeyPatch) -> None:
    """Enabled AI without GEMINI_API_KEY reports not_configured and still extracts."""
    monkeypatch.setenv("AI_EXTRACTION_ENABLED", "true")
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)

    minimal = "FICTIONAL SAMPLE\nAccused arrested on 10/01/2026 u/s 379 IPC.\n"
    result = extract_case(minimal)
    assert result.ai == {"status": "not_configured", "model": None}
    assert result.fields["case_id"].value is None
    assert result.fields["case_id"].confidence == 0.0
    assert result.fields["case_id"].source == "missing"


def test_extract_case_digital_pdf(monkeypatch: pytest.MonkeyPatch) -> None:
    """Digital PDF with >= 50 chars extracts text layer via pypdf."""
    monkeypatch.setenv("AI_EXTRACTION_ENABLED", "false")
    pdf_bytes = _build_digital_pdf(SAMPLE_ORDER_TEXT)

    result = extract_case(pdf_bytes, filename="order.pdf")
    assert result.ocr == {"backend": "pypdf", "status": "ok"}
    assert result.case_draft["case_id"] == "BA-210/2026"
    assert result.case_draft["detention_start_date"] == "2026-01-10"
    assert result.case_draft["sections"] == [{"act": "IPC", "section": "379"}]


def test_negative_fake_pdf_exe_rejected() -> None:
    """PE/EXE bytes disguised with .pdf filename are rejected as UnsupportedFileError."""
    exe_bytes = b"MZ\x90\x00\x03\x00\x00\x00\x04\x00\x00\x00\xff\xff"
    with pytest.raises(UnsupportedFileError):
        extract_case(exe_bytes, filename="order.pdf")


def test_negative_empty_file_rejected() -> None:
    """Zero-byte payload raises UnsupportedFileError."""
    with pytest.raises(UnsupportedFileError):
        extract_case(b"", filename="empty.txt")


def test_negative_oversized_file_rejected(monkeypatch: pytest.MonkeyPatch) -> None:
    """Payload exceeding MAX_UPLOAD_MB raises FileTooLargeError."""
    monkeypatch.setenv("MAX_UPLOAD_MB", "1")
    oversized = b"A" * (1024 * 1024 + 1)
    with pytest.raises(FileTooLargeError):
        extract_case(oversized, filename="large.txt")


def test_negative_image_and_scanned_pdf_require_ocr() -> None:
    """PNG magic bytes and blank-page PDF raise OcrNotConfiguredError without fabricating text."""
    png_bytes = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"
    with pytest.raises(OcrNotConfiguredError):
        extract_case(png_bytes, filename="scan.png")

    blank_pdf = _build_blank_pdf()
    with pytest.raises(OcrNotConfiguredError):
        extract_case(blank_pdf, filename="scan.pdf")

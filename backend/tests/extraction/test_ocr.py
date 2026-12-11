"""Tests for OCR extraction (Tesseract + Gemini vision fallback) and pipeline integration."""

from __future__ import annotations

import io
from types import SimpleNamespace

import pytest
from PIL import Image, ImageDraw

from app.extraction import ocr
from app.extraction.errors import OcrNotConfiguredError
from app.extraction.ocr import OcrResult, ocr_to_text
from app.extraction.pipeline import extract_case


def _make_png_with_text(text: str) -> bytes:
    """Render synthetic English text onto an in-memory PNG image via Pillow."""
    img = Image.new("RGB", (900, 200), color=(255, 255, 255))
    draw = ImageDraw.Draw(img)
    draw.text((20, 40), text, fill=(0, 0, 0))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_ocr_off_raises_not_configured(monkeypatch: pytest.MonkeyPatch) -> None:
    """OCR_BACKEND=off raises OcrNotConfiguredError without fabricating text."""
    monkeypatch.setenv("OCR_BACKEND", "off")
    png_bytes = _make_png_with_text("FICTIONAL SAMPLE")
    with pytest.raises(OcrNotConfiguredError):
        ocr_to_text(png_bytes, "image/png")


def test_ocr_auto_unconfigured_raises_not_configured(monkeypatch: pytest.MonkeyPatch) -> None:
    """Auto mode raises OcrNotConfiguredError when Tesseract and Gemini are both unavailable."""
    monkeypatch.setenv("OCR_BACKEND", "auto")
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("GEMINI_MODEL", raising=False)
    monkeypatch.setattr(ocr, "_resolve_tesseract_cmd", lambda _cmd: None)

    png_bytes = _make_png_with_text("FICTIONAL SAMPLE")
    with pytest.raises(OcrNotConfiguredError):
        ocr_to_text(png_bytes, "image/png")


def test_ocr_english_image_and_pipeline_integration(monkeypatch: pytest.MonkeyPatch) -> None:
    """Tesseract path extracts English text and pipeline runs regex extraction on it."""
    sample_text = (
        "FICTIONAL SAMPLE\n"
        "Bail Application No. BA-501/2026\n"
        "FIR No. 12/2025 u/s 379 IPC.\n"
        "The accused was arrested on 10/01/2026 and is a first-time offender.\n"
    )
    png_bytes = _make_png_with_text(sample_text)

    monkeypatch.setenv("OCR_BACKEND", "tesseract")
    monkeypatch.setenv("AI_EXTRACTION_ENABLED", "false")
    monkeypatch.setattr(ocr, "_resolve_tesseract_cmd", lambda _cmd: "tesseract")
    monkeypatch.setattr(ocr, "_tesseract_image_to_string", lambda _img: sample_text)

    ocr_res = ocr_to_text(png_bytes, "image/png")
    assert ocr_res.backend == "tesseract"
    assert "BA-501/2026" in ocr_res.text

    pipeline_res = extract_case(png_bytes, filename="order.png")
    assert pipeline_res.ocr == {"backend": "tesseract", "status": "ok"}
    assert pipeline_res.case_draft["case_id"] == "BA-501/2026"
    assert pipeline_res.case_draft["detention_start_date"] == "2026-01-10"
    assert pipeline_res.case_draft["first_time_offender"] is True


def test_ocr_hindi_devanagari_via_gemini_fallback(monkeypatch: pytest.MonkeyPatch) -> None:
    """Auto mode falls back to Gemini vision when Tesseract is absent and preserves Hindi."""
    hindi_text = "न्यायालय मुख्य न्यायिक मजिस्ट्रेट\nअभियुक्त को दिनांक 10/01/2026 को गिरफ्तार किया गया।"
    png_bytes = _make_png_with_text("Hindi order image")

    monkeypatch.setenv("OCR_BACKEND", "auto")
    monkeypatch.setenv("GEMINI_API_KEY", "dummy-key")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-2.5-flash")
    monkeypatch.setattr(ocr, "_resolve_tesseract_cmd", lambda _cmd: None)

    class StubModels:
        def generate_content(self, **_kwargs: object) -> SimpleNamespace:
            return SimpleNamespace(text=hindi_text)

    class StubClient:
        def __init__(self, **_kwargs: object) -> None:
            self.models = StubModels()

    monkeypatch.setattr(ocr.genai, "Client", StubClient)

    result: OcrResult = ocr_to_text(png_bytes, "image/png")
    assert result.backend == "gemini"
    assert any("\u0900" <= ch <= "\u097f" for ch in result.text)


def test_pipeline_image_unconfigured_raises_ocr_error(monkeypatch: pytest.MonkeyPatch) -> None:
    """Pipeline propagates OcrNotConfiguredError on PNG input when OCR is off."""
    monkeypatch.setenv("OCR_BACKEND", "off")
    png_bytes = _make_png_with_text("FICTIONAL SAMPLE")
    with pytest.raises(OcrNotConfiguredError):
        extract_case(png_bytes, filename="scan.png")

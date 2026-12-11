"""Offline court-order extraction pipeline."""

from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field

from app.config import Settings, get_settings
from app.extraction.file_detect import detect_file_type, validate_size
from app.extraction.llm_extract import llm_extract
from app.extraction.merge import merge_extractions
from app.extraction.ocr import ocr_to_text
from app.extraction.pdf_text import extract_pdf_text
from app.extraction.regex_extract import ExtractedField, regex_extract

CASE_INPUT_KEYS: tuple[str, ...] = (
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


class ExtractionResult(BaseModel):
    """Structured extraction output matching docs/architecture.md section 6."""

    fields: dict[str, ExtractedField]
    case_draft: dict[str, Any]
    text: str
    source_document_id: str | None = None
    ocr: dict[str, Any]
    ai: dict[str, Any]
    warnings: list[str] = Field(default_factory=list)


def _extract_text_from_input(
    data: bytes | str,
    max_upload_mb: int,
) -> tuple[str, dict[str, Any]]:
    """Validate size/magic bytes and return extracted text plus OCR metadata."""
    if isinstance(data, str):
        validate_size(len(data.encode("utf-8")), max_upload_mb)
        return data, {"backend": None, "status": "not_needed"}

    validate_size(len(data), max_upload_mb)
    detected = detect_file_type(data)
    if detected.kind == "txt":
        return data.decode("utf-8"), {"backend": None, "status": "not_needed"}
    if detected.kind == "pdf":
        pdf_res = extract_pdf_text(data)
        if pdf_res.needs_ocr:
            ocr_res = ocr_to_text(data, detected.mime)
            return ocr_res.text, {"backend": ocr_res.backend, "status": "ok"}
        return pdf_res.text, {"backend": "pypdf", "status": "ok"}

    ocr_res = ocr_to_text(data, detected.mime)
    return ocr_res.text, {"backend": ocr_res.backend, "status": "ok"}


def _apply_ai_extraction(
    text: str,
    fields: dict[str, ExtractedField],
    warnings: list[str],
    settings: Settings,
) -> tuple[dict[str, ExtractedField], dict[str, Any]]:
    """Run optional Gemini extraction and merge with regex fields."""
    if not settings.ai_extraction_enabled:
        return fields, {"status": "disabled", "model": None}
    if not settings.gemini_api_key or not settings.gemini_model:
        return fields, {"status": "not_configured", "model": None}

    llm_res = llm_extract(text)
    if llm_res is None:
        warnings.append("AI extraction failed or returned invalid schema; regex retained.")
        return fields, {"status": "failed", "model": settings.gemini_model}

    merged = merge_extractions(fields, llm_res, warnings)
    return merged, {"status": "used", "model": settings.gemini_model}


def extract_case(
    data: bytes | str,
    filename: str | None = None,
    mime: str | None = None,
) -> ExtractionResult:
    """Extract CaseInput fields from text, digital PDF, scanned PDF, or image."""
    _ = (filename, mime)
    settings = get_settings()
    text, ocr_info = _extract_text_from_input(data, settings.max_upload_mb)
    regex_res = regex_extract(text)

    fields: dict[str, ExtractedField] = {}
    for key in CASE_INPUT_KEYS:
        fields[key] = regex_res.fields.get(
            key,
            ExtractedField(value=None, confidence=0.0, source="missing", evidence=None),
        )

    warnings = list(regex_res.warnings)
    merged_fields, ai_info = _apply_ai_extraction(text, fields, warnings, settings)
    case_draft: dict[str, Any] = {key: merged_fields[key].value for key in CASE_INPUT_KEYS}
    return ExtractionResult(
        fields=merged_fields,
        case_draft=case_draft,
        text=text,
        source_document_id=None,
        ocr=ocr_info,
        ai=ai_info,
        warnings=warnings,
    )

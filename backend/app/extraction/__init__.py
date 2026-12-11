"""Extraction package for Mukti court order processing."""

from app.extraction.errors import (
    ExtractionError,
    FileTooLargeError,
    OcrNotConfiguredError,
    UnsupportedFileError,
)
from app.extraction.file_detect import DetectedFile, detect_file_type, validate_size
from app.extraction.ocr import OcrResult, ocr_to_text
from app.extraction.pdf_text import PdfTextResult, extract_pdf_text
from app.extraction.pipeline import ExtractionResult, extract_case
from app.extraction.regex_extract import (
    MAX_TEXT_CHARS,
    EvidenceSpan,
    ExtractedField,
    RegexExtractionResult,
    regex_extract,
)

__all__ = [
    "MAX_TEXT_CHARS",
    "DetectedFile",
    "EvidenceSpan",
    "ExtractedField",
    "ExtractionError",
    "ExtractionResult",
    "FileTooLargeError",
    "OcrNotConfiguredError",
    "OcrResult",
    "PdfTextResult",
    "RegexExtractionResult",
    "UnsupportedFileError",
    "detect_file_type",
    "extract_case",
    "extract_pdf_text",
    "ocr_to_text",
    "regex_extract",
    "validate_size",
]

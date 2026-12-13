"""Extraction package for Mukti court order processing."""

from app.extraction.errors import (
    ExtractionError,
    FileTooLargeError,
    OcrNotConfiguredError,
    UnsupportedFileError,
)
from app.extraction.file_detect import DetectedFile, detect_file_type, validate_size
from app.extraction.llm_extract import (
    LlmExtraction,
    LlmSectionRef,
    clear_llm_cache,
    llm_extract,
)
from app.extraction.merge import merge_extractions
from app.extraction.ocr import OcrResult, ocr_to_text
from app.extraction.pdf_text import PdfTextResult, extract_pdf_text
from app.extraction.pipeline import extract_case
from app.extraction.regex_extract import (
    MAX_TEXT_CHARS,
    RegexExtractionResult,
    regex_extract,
)
from app.schemas import EvidenceSpan, ExtractedField, ExtractionResult

__all__ = [
    "MAX_TEXT_CHARS",
    "DetectedFile",
    "EvidenceSpan",
    "ExtractedField",
    "ExtractionError",
    "ExtractionResult",
    "FileTooLargeError",
    "LlmExtraction",
    "LlmSectionRef",
    "OcrNotConfiguredError",
    "OcrResult",
    "PdfTextResult",
    "RegexExtractionResult",
    "UnsupportedFileError",
    "clear_llm_cache",
    "detect_file_type",
    "extract_case",
    "extract_pdf_text",
    "llm_extract",
    "merge_extractions",
    "ocr_to_text",
    "regex_extract",
    "validate_size",
]

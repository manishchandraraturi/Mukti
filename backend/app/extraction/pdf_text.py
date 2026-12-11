"""Digital PDF text-layer extraction via pypdf."""

from __future__ import annotations

import io

from pydantic import BaseModel
from pypdf import PdfReader
from pypdf.errors import PdfReadError

from app.extraction.errors import UnsupportedFileError

MIN_CHARS_PER_PAGE = 50


class PdfTextResult(BaseModel):
    """Extracted PDF text layer and scan detection flag."""

    text: str
    page_count: int
    needs_ocr: bool


def extract_pdf_text(data: bytes) -> PdfTextResult:
    """Extract text from a digital PDF; flag scanned PDFs with < 50 chars/page."""
    try:
        reader = PdfReader(io.BytesIO(data))
    except PdfReadError as exc:
        raise UnsupportedFileError("Invalid or unreadable PDF file.") from exc

    page_count = len(reader.pages)
    if page_count == 0:
        return PdfTextResult(text="", page_count=0, needs_ocr=True)

    page_texts: list[str] = []
    needs_ocr = False
    for page in reader.pages:
        extracted = (page.extract_text() or "").strip()
        if len(extracted) < MIN_CHARS_PER_PAGE:
            needs_ocr = True
        if extracted:
            page_texts.append(extracted)

    joined = "\n\n".join(page_texts)
    if not joined:
        needs_ocr = True

    return PdfTextResult(text=joined, page_count=page_count, needs_ocr=needs_ocr)

"""Typed domain exceptions for extraction validation and OCR availability."""

from __future__ import annotations


class ExtractionError(Exception):
    """Base extraction error carrying canonical API error code and HTTP status."""

    def __init__(self, code: str, message: str, status_code: int) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code


class UnsupportedFileError(ExtractionError):
    """Raised when uploaded bytes do not match an allowed file format."""

    def __init__(self, message: str = "Unsupported file type.") -> None:
        super().__init__(code="UNSUPPORTED_FILE", message=message, status_code=415)


class FileTooLargeError(ExtractionError):
    """Raised when uploaded payload exceeds MAX_UPLOAD_MB."""

    def __init__(self, message: str = "Uploaded file exceeds size limit.") -> None:
        super().__init__(code="FILE_TOO_LARGE", message=message, status_code=413)


class OcrNotConfiguredError(ExtractionError):
    """Raised when image or scanned PDF requires OCR and no OCR backend is ready."""

    def __init__(self, message: str = "OCR backend is not configured.") -> None:
        super().__init__(code="OCR_NOT_CONFIGURED", message=message, status_code=503)

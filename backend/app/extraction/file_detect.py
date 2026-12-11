"""Magic-byte file type detection and upload size validation."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

from app.extraction.errors import FileTooLargeError, UnsupportedFileError

FileKind = Literal["pdf", "png", "jpg", "txt"]

_ALLOWED_TEXT_CONTROLS = frozenset({"\t", "\n", "\r", "\f", "\v"})


@dataclass(frozen=True)
class DetectedFile:
    """Validated file type detected from magic bytes."""

    kind: FileKind
    mime: str


def validate_size(size_bytes: int, max_upload_mb: int) -> None:
    """Enforce upload size limit against MAX_UPLOAD_MB."""
    limit_bytes = max_upload_mb * 1024 * 1024
    if size_bytes > limit_bytes:
        raise FileTooLargeError(f"File size exceeds {max_upload_mb} MB limit.")


def detect_file_type(data: bytes) -> DetectedFile:
    """Detect input file type strictly from magic bytes or clean UTF-8 text."""
    if len(data) == 0:
        raise UnsupportedFileError("Uploaded file is empty.")

    if data.startswith(b"%PDF-"):
        return DetectedFile(kind="pdf", mime="application/pdf")
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return DetectedFile(kind="png", mime="image/png")
    if data.startswith(b"\xff\xd8\xff"):
        return DetectedFile(kind="jpg", mime="image/jpeg")

    if b"\x00" in data:
        raise UnsupportedFileError("Binary file is not supported.")

    try:
        decoded = data.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise UnsupportedFileError("Unsupported binary or non-UTF-8 file.") from exc

    for ch in decoded:
        if ord(ch) < 32 and ch not in _ALLOWED_TEXT_CONTROLS:
            raise UnsupportedFileError("Unsupported binary control bytes in file.")

    return DetectedFile(kind="txt", mime="text/plain")

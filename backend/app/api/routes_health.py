"""Health check endpoint reporting truthful runtime status."""

from __future__ import annotations

import importlib.util
import logging
import shutil
import sqlite3
from pathlib import Path
from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel

from app.config import ENGINE_VERSION, Settings, get_settings

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["health"])


class EngineHealth(BaseModel):
    """Rule engine health status."""

    status: Literal["ok"]
    version: str


class AiHealth(BaseModel):
    """Gemini AI extraction health status."""

    status: Literal["ok", "not_configured", "disabled"]
    model: str | None


class OcrHealth(BaseModel):
    """OCR subsystem health status."""

    status: Literal["ok", "not_configured"]
    backend: str | None


class DbHealth(BaseModel):
    """Database connectivity health status."""

    status: Literal["ok", "error"]


class HealthResponse(BaseModel):
    """Top-level health response matching docs/api.md section 4."""

    engine: EngineHealth
    ai: AiHealth
    ocr: OcrHealth
    db: DbHealth
    demo_mode: bool


def _is_tesseract_available(tesseract_cmd: str) -> bool:
    """Return True only when pytesseract is installed and a tesseract binary is reachable."""
    if importlib.util.find_spec("pytesseract") is None:
        return False
    cmd = tesseract_cmd.strip()
    if cmd:
        return Path(cmd).is_file() or shutil.which(cmd) is not None
    return shutil.which("tesseract") is not None


def _is_gemini_available(settings: Settings) -> bool:
    """Return True when AI extraction is enabled and both key and model are configured."""
    return (
        settings.ai_extraction_enabled
        and bool(settings.gemini_api_key.strip())
        and bool(settings.gemini_model.strip())
    )


def _resolve_ai_health(settings: Settings) -> AiHealth:
    """Compute truthful AI status without hard-coding availability."""
    if not settings.ai_extraction_enabled:
        return AiHealth(status="disabled", model=None)
    if settings.gemini_api_key.strip() and settings.gemini_model.strip():
        return AiHealth(status="ok", model=settings.gemini_model.strip())
    return AiHealth(status="not_configured", model=None)


def _resolve_ocr_health(settings: Settings) -> OcrHealth:
    """Compute truthful OCR status based on OCR_BACKEND and runtime availability."""
    backend = settings.ocr_backend
    if backend == "off":
        return OcrHealth(status="not_configured", backend=None)
    if backend == "tesseract":
        if _is_tesseract_available(settings.tesseract_cmd):
            return OcrHealth(status="ok", backend="tesseract")
        return OcrHealth(status="not_configured", backend=None)
    if backend == "gemini":
        if _is_gemini_available(settings):
            return OcrHealth(status="ok", backend="gemini")
        return OcrHealth(status="not_configured", backend=None)
    # Auto mode prefers offline Tesseract, falling back to Gemini vision if configured.
    if _is_tesseract_available(settings.tesseract_cmd):
        return OcrHealth(status="ok", backend="tesseract")
    if _is_gemini_available(settings):
        return OcrHealth(status="ok", backend="gemini")
    return OcrHealth(status="not_configured", backend=None)


def _check_db_health(database_url: str) -> DbHealth:
    """Verify SQLite connectivity with a lightweight SELECT 1 probe."""
    try:
        if database_url == "sqlite:///:memory:":
            target = ":memory:"
        elif database_url.startswith("sqlite:///"):
            raw_path = database_url.removeprefix("sqlite:///")
            db_path = Path(raw_path)
            db_path.parent.mkdir(parents=True, exist_ok=True)
            target = str(db_path)
        else:
            logger.warning("Unsupported database URL scheme for health check")
            return DbHealth(status="error")

        conn = sqlite3.connect(target, timeout=2.0)
        try:
            conn.execute("SELECT 1")
        finally:
            conn.close()
        return DbHealth(status="ok")
    except (sqlite3.Error, OSError) as exc:
        logger.warning("Database health check failed: %s", exc)
        return DbHealth(status="error")


@router.get("/health", response_model=HealthResponse)
def get_health() -> HealthResponse:
    """Return truthful service health for engine, AI, OCR, database, and demo mode."""
    settings = get_settings()
    return HealthResponse(
        engine=EngineHealth(status="ok", version=ENGINE_VERSION),
        ai=_resolve_ai_health(settings),
        ocr=_resolve_ocr_health(settings),
        db=_check_db_health(settings.database_url),
        demo_mode=settings.demo_mode,
    )

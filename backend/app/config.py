"""Application configuration loaded exclusively from environment variables."""

from __future__ import annotations

import os
from typing import Literal

from pydantic import BaseModel, Field

ENGINE_VERSION = "mukti-rules-1.0.0"

AppEnv = Literal["development", "test", "production"]
OcrBackend = Literal["auto", "tesseract", "gemini", "off"]


def _parse_bool(raw: str | None, default: bool) -> bool:
    """Parse common boolean environment variable strings."""
    if raw is None or raw.strip() == "":
        return default
    normalized = raw.strip().lower()
    if normalized in {"1", "true", "yes", "on"}:
        return True
    if normalized in {"0", "false", "no", "off"}:
        return False
    raise ValueError(f"Invalid boolean value: {raw!r}")


def _parse_int(raw: str | None, default: int) -> int:
    """Parse integer environment variable strings with a fallback default."""
    if raw is None or raw.strip() == "":
        return default
    return int(raw.strip())


def _parse_cors_origins(raw: str | None) -> list[str]:
    """Parse comma-separated CORS origins into a clean list."""
    if raw is None or raw.strip() == "":
        return ["http://localhost:5173"]
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


class Settings(BaseModel):
    """Typed application settings matching docs/architecture.md section 9."""

    app_env: AppEnv = "development"
    database_url: str = "sqlite:///./backend/data/mukti.db"
    log_level: str = "INFO"
    cors_origins: list[str] = Field(default_factory=lambda: ["http://localhost:5173"])
    access_passcode: str = ""
    max_upload_mb: int = Field(10, ge=1)
    gemini_api_key: str = ""
    gemini_model: str = ""
    ai_extraction_enabled: bool = True
    ocr_backend: OcrBackend = "auto"
    tesseract_cmd: str = ""
    due_soon_days: int = Field(30, ge=0)
    require_verified_sections: bool = False
    demo_mode: bool = True


def get_settings() -> Settings:
    """Load settings from os.environ. This is the only module permitted to read env vars."""
    app_env_raw = os.environ.get("APP_ENV", "development").strip().lower() or "development"
    require_verified_default = app_env_raw == "production"
    ocr_raw = os.environ.get("OCR_BACKEND", "auto").strip().lower() or "auto"
    log_level_raw = os.environ.get("LOG_LEVEL", "INFO").strip().upper() or "INFO"

    return Settings(
        app_env=app_env_raw,  # type: ignore[arg-type]
        database_url=os.environ.get("DATABASE_URL", "sqlite:///./backend/data/mukti.db").strip()
        or "sqlite:///./backend/data/mukti.db",
        log_level=log_level_raw,
        cors_origins=_parse_cors_origins(os.environ.get("CORS_ORIGINS")),
        access_passcode=os.environ.get("ACCESS_PASSCODE", "").strip(),
        max_upload_mb=_parse_int(os.environ.get("MAX_UPLOAD_MB"), 10),
        gemini_api_key=os.environ.get("GEMINI_API_KEY", "").strip(),
        gemini_model=os.environ.get("GEMINI_MODEL", "").strip(),
        ai_extraction_enabled=_parse_bool(os.environ.get("AI_EXTRACTION_ENABLED"), True),
        ocr_backend=ocr_raw,  # type: ignore[arg-type]
        tesseract_cmd=os.environ.get("TESSERACT_CMD", "").strip(),
        due_soon_days=_parse_int(os.environ.get("DUE_SOON_DAYS"), 30),
        require_verified_sections=_parse_bool(
            os.environ.get("REQUIRE_VERIFIED_SECTIONS"),
            require_verified_default,
        ),
        demo_mode=_parse_bool(os.environ.get("DEMO_MODE"), True),
    )

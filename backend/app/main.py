"""FastAPI application entrypoint, middleware, and centralized error handling."""

from __future__ import annotations

import hmac
import logging
import time
import uuid
from pathlib import Path
from typing import Any

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from starlette.exceptions import HTTPException as StarletteHTTPException
from starlette.responses import Response

from app.api.routes_health import router as health_router
from app.config import ENGINE_VERSION, get_settings

CSP_HEADER_VALUE = (
    "default-src 'self'; "
    "script-src 'self'; "
    "style-src 'self'; "
    "font-src 'self'; "
    "img-src 'self' data:; "
    "object-src 'none'; "
    "base-uri 'self'; "
    "frame-ancestors 'none'"
)


class ErrorDetail(BaseModel):
    """Standard error payload matching docs/api.md section 3."""

    code: str
    message: str
    details: dict[str, Any] = {}


class ErrorEnvelope(BaseModel):
    """Top-level error wrapper."""

    error: ErrorDetail


class AppError(Exception):
    """Application exception mapped to the standard API error envelope."""

    def __init__(
        self,
        code: str,
        message: str,
        status_code: int = status.HTTP_400_BAD_REQUEST,
        details: dict[str, Any] | None = None,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code
        self.details = details or {}


def _configure_logging(level_name: str) -> None:
    """Configure structured logging without exposing secrets or document payloads."""
    level = getattr(logging, level_name.upper(), logging.INFO)
    logging.basicConfig(
        level=level,
        format="%(asctime)s level=%(levelname)s logger=%(name)s %(message)s",
        force=True,
    )


def _error_response(
    status_code: int,
    code: str,
    message: str,
    details: dict[str, Any] | None = None,
) -> JSONResponse:
    """Build a JSONResponse using the canonical error envelope."""
    payload = ErrorEnvelope(
        error=ErrorDetail(code=code, message=message, details=details or {}),
    )
    return JSONResponse(status_code=status_code, content=payload.model_dump())


def _http_status_to_code(status_code: int) -> str:
    """Map standard HTTP status codes to documented API error codes."""
    mapping = {
        status.HTTP_401_UNAUTHORIZED: "UNAUTHORIZED",
        status.HTTP_403_FORBIDDEN: "NOT_DEMO_CASE",
        status.HTTP_404_NOT_FOUND: "NOT_FOUND",
        status.HTTP_409_CONFLICT: "CONFLICT",
        status.HTTP_413_REQUEST_ENTITY_TOO_LARGE: "FILE_TOO_LARGE",
        status.HTTP_415_UNSUPPORTED_MEDIA_TYPE: "UNSUPPORTED_FILE",
        status.HTTP_422_UNPROCESSABLE_ENTITY: "VALIDATION_ERROR",
        status.HTTP_429_TOO_MANY_REQUESTS: "RATE_LIMITED",
        status.HTTP_503_SERVICE_UNAVAILABLE: "OCR_NOT_CONFIGURED",
    }
    return mapping.get(status_code, "INTERNAL" if status_code >= 500 else "VALIDATION_ERROR")


def _apply_security_headers(response: Response, path: str) -> None:
    """Attach security headers required by docs/security.md section 5."""
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["Content-Security-Policy"] = CSP_HEADER_VALUE
    if path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"


def _register_security_middleware(application: FastAPI, logger: logging.Logger) -> None:
    """Register passcode check, request timing log, and security response headers."""

    @application.middleware("http")
    async def security_and_request_middleware(request: Request, call_next: Any) -> Response:
        request_id = uuid.uuid4().hex[:12]
        start_time = time.monotonic()

        active_settings = get_settings()
        is_protected_api = (
            active_settings.access_passcode
            and request.url.path.startswith("/api/")
            and request.url.path != "/api/health"
        )
        if is_protected_api:
            provided = request.headers.get("X-Access-Passcode", "")
            if not hmac.compare_digest(provided, active_settings.access_passcode):
                response: Response = _error_response(
                    status.HTTP_401_UNAUTHORIZED,
                    "UNAUTHORIZED",
                    "Missing or invalid access passcode.",
                )
            else:
                response = await call_next(request)
        else:
            response = await call_next(request)

        duration_ms = round((time.monotonic() - start_time) * 1000, 2)
        logger.info(
            "request_id=%s method=%s path=%s status=%s duration_ms=%s",
            request_id,
            request.method,
            request.url.path,
            response.status_code,
            duration_ms,
        )
        _apply_security_headers(response, request.url.path)
        return response


def _register_exception_handlers(application: FastAPI, logger: logging.Logger) -> None:
    """Register centralized exception handlers for canonical API error envelopes."""

    @application.exception_handler(AppError)
    async def handle_app_error(_request: Request, exc: AppError) -> JSONResponse:
        return _error_response(exc.status_code, exc.code, exc.message, exc.details)

    @application.exception_handler(RequestValidationError)
    async def handle_validation_error(
        _request: Request,
        exc: RequestValidationError,
    ) -> JSONResponse:
        return _error_response(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            "VALIDATION_ERROR",
            "Request validation failed.",
            {"errors": exc.errors()},
        )

    @application.exception_handler(StarletteHTTPException)
    async def handle_http_exception(
        _request: Request,
        exc: StarletteHTTPException,
    ) -> JSONResponse:
        return _error_response(
            exc.status_code,
            _http_status_to_code(exc.status_code),
            str(exc.detail),
        )

    @application.exception_handler(Exception)
    async def handle_unexpected_error(request: Request, exc: Exception) -> JSONResponse:
        logger.exception("Unhandled exception on %s %s: %s", request.method, request.url.path, exc)
        return _error_response(
            status.HTTP_500_INTERNAL_SERVER_ERROR,
            "INTERNAL",
            "An unexpected internal error occurred.",
        )


def _mount_frontend_spa(application: FastAPI) -> None:
    """Serve built frontend/dist assets and SPA fallback when present."""
    dist_dir = Path(__file__).resolve().parents[2] / "frontend" / "dist"
    index_file = dist_dir / "index.html"
    if not dist_dir.is_dir() or not index_file.is_file():
        return

    assets_dir = dist_dir / "assets"
    if assets_dir.is_dir():
        application.mount("/assets", StaticFiles(directory=assets_dir), name="frontend-assets")

    resolved_dist = dist_dir.resolve()

    @application.get("/{full_path:path}", include_in_schema=False)
    async def serve_spa(full_path: str) -> FileResponse:
        if full_path == "api" or full_path.startswith("api/"):
            raise StarletteHTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
        if full_path:
            candidate = (resolved_dist / full_path).resolve()
            if candidate.is_relative_to(resolved_dist) and candidate.is_file():
                return FileResponse(candidate)
        return FileResponse(index_file)


def create_app() -> FastAPI:
    """Construct and configure the FastAPI application."""
    settings = get_settings()
    _configure_logging(settings.log_level)
    logger = logging.getLogger("mukti.api")

    application = FastAPI(
        title="Mukti API",
        version=ENGINE_VERSION,
        description="Decision-support API for BNSS Section 479 undertrial review.",
    )
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    _register_security_middleware(application, logger)
    _register_exception_handlers(application, logger)
    application.include_router(health_router)
    _mount_frontend_spa(application)
    return application


app = create_app()

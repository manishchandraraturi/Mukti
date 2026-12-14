"""Analyze and stateless calculation endpoints (POST /api/analyze, POST /api/calculate)."""

from __future__ import annotations

from datetime import date
from typing import Any

from fastapi import APIRouter, HTTPException, Request, status
from pydantic import BaseModel, Field, ValidationError
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.engine.rules import calculate_eligibility
from app.engine.term_math import today_in_kolkata
from app.extraction.pipeline import extract_case
from app.schemas import CaseInput, EligibilityResult, ExtractionResult, SectionRef

limiter = Limiter(key_func=get_remote_address, default_limits=["60/minute"])

router = APIRouter(prefix="/api", tags=["analyze"])


class AnalyzeTextRequest(BaseModel):
    """JSON body for POST /api/analyze."""

    text: str = Field(min_length=1)


class AnalyzeResponse(BaseModel):
    """Response model for POST /api/analyze."""

    extraction: ExtractionResult
    preview: EligibilityResult | None = None


def _parse_preview_sections(raw_sections: Any) -> list[SectionRef]:
    """Convert extracted section dicts into validated SectionRef instances."""
    if not isinstance(raw_sections, list):
        return []
    parsed: list[SectionRef] = []
    for item in raw_sections:
        if not isinstance(item, dict):
            continue
        act = item.get("act")
        section = item.get("section")
        if act in ("BNS", "IPC") and isinstance(section, str) and section.strip():
            parsed.append(SectionRef(act=act, section=section.strip()))
    return parsed


def _build_preview(extraction: ExtractionResult) -> EligibilityResult | None:
    """Compute preview EligibilityResult when required draft fields are valid."""
    draft = extraction.case_draft
    sections = _parse_preview_sections(draft.get("sections"))
    if not sections:
        return None

    raw_date = draft.get("detention_start_date")
    if isinstance(raw_date, date):
        start_date = raw_date
    elif isinstance(raw_date, str) and raw_date.strip():
        try:
            start_date = date.fromisoformat(raw_date.strip())
        except ValueError:
            return None
    else:
        return None

    if start_date > today_in_kolkata():
        return None

    try:
        preview_input = CaseInput(
            case_id=str(draft.get("case_id") or "PREVIEW").strip() or "PREVIEW",
            accused_alias=str(draft.get("accused_alias") or "Accused (fictional)").strip()
            or "Accused (fictional)",
            court=draft.get("court"),
            fir_number=draft.get("fir_number"),
            sections=sections,
            detention_start_date=start_date,
            first_time_offender=draft.get("first_time_offender"),
            delay_by_accused_days=max(0, int(draft.get("delay_by_accused_days") or 0)),
            other_cases_pending=draft.get("other_cases_pending"),
        )
    except (ValidationError, ValueError, TypeError):
        return None

    return calculate_eligibility(preview_input)


async def _extract_from_request(request: Request) -> ExtractionResult:
    """Parse multipart file or JSON text body and run extract_case."""
    content_type = (request.headers.get("content-type") or "").lower()

    if "multipart/form-data" in content_type:
        form = await request.form()
        upload = form.get("file")
        if upload is None or not hasattr(upload, "read"):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Multipart upload requires a 'file' field.",
            )
        raw_bytes = await upload.read()
        filename = getattr(upload, "filename", None)
        mime = getattr(upload, "content_type", None)
        return extract_case(raw_bytes, filename=filename, mime=mime)

    if "application/json" in content_type:
        try:
            payload = await request.json()
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Invalid JSON payload.",
            ) from exc
        req = AnalyzeTextRequest.model_validate(payload)
        if not req.text.strip():
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Order text cannot be blank.",
            )
        try:
            return extract_case(req.text)
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=str(exc),
            ) from exc

    raise HTTPException(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        detail="Content-Type must be multipart/form-data or application/json.",
    )


@router.post("/analyze", response_model=AnalyzeResponse)
@limiter.limit("10/minute")
async def analyze_order(request: Request) -> AnalyzeResponse:
    """Extract CaseInput fields from an uploaded or pasted order and preview eligibility."""
    extraction = await _extract_from_request(request)
    preview = _build_preview(extraction)
    return AnalyzeResponse(extraction=extraction, preview=preview)


@router.post("/calculate", response_model=EligibilityResult)
def calculate_case(request: Request, case_input: CaseInput) -> EligibilityResult:
    """Statelessly calculate BNSS Section 479 eligibility for a CaseInput."""
    _ = request
    if case_input.detention_start_date > today_in_kolkata():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="FUTURE_START_DATE: detention_start_date cannot be in the future.",
        )
    return calculate_eligibility(case_input)

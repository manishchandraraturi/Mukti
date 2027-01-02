"""Cases routes (P6-a): list, create, get, patch, delete (demo only) and audit.

Every response uses the models from app.schemas (CaseView, CaseRecord,
EligibilityResult). The result is always computed with calculate_eligibility at
request time and is never stored or cached (docs/schema.md section 1).
"""

from __future__ import annotations

from datetime import date
from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException, Response
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlmodel import Session

from app.api.routes_cases_helpers import (
    VALID_SORTS,
    VALID_STATUSES,
    application_filename,
    audit_item,
    build_case_view,
    case_id_error,
    current_today,
    matches_query,
    merge_case_input,
    record_to_input,
    sort_key,
    write_audit_event,
)
from app.db import repository
from app.db.session import get_session
from app.engine.rules import calculate_eligibility
from app.pdf.application import ApplicationNotAvailableError, build_application_pdf
from app.schemas import CaseInput, CaseView, SectionRef

router = APIRouter(prefix="/api", tags=["cases"])

SessionDep = Annotated[Session, Depends(get_session)]


class CreateCaseRequest(BaseModel):
    """Body for POST /api/cases (docs/api.md section 4)."""

    input: CaseInput
    source_document_id: str | None = None


class PatchCaseRequest(BaseModel):
    """Partial CaseInput plus optional reviewed flag for PATCH /api/cases/{case_id}."""

    case_id: str | None = None
    accused_alias: str | None = None
    court: str | None = None
    fir_number: str | None = None
    sections: list[SectionRef] | None = None
    detention_start_date: date | None = None
    first_time_offender: bool | None = None
    delay_by_accused_days: int | None = None
    other_cases_pending: bool | None = None
    reviewed: bool | None = None


class CaseListResponse(BaseModel):
    """Body for GET /api/cases."""

    items: list[CaseView]
    count: int


class AuditItem(BaseModel):
    """One audit row as returned by GET /api/cases/{case_id}/audit."""

    id: int
    event: str
    actor: str
    engine_version: str
    as_of_date: str
    created_at: str
    payload: dict[str, Any]


class AuditListResponse(BaseModel):
    """Body for GET /api/cases/{case_id}/audit, newest first."""

    items: list[AuditItem]


def _reject_future_date(start: date) -> None:
    """Raise the documented 422 FUTURE_START_DATE error when start is after today."""
    if start > current_today():
        raise HTTPException(
            status_code=422,
            detail="FUTURE_START_DATE: detention_start_date cannot be in the future.",
        )


def _require_case(session: Session, case_id: str):
    """Return the stored record or raise the documented 404 NOT_FOUND error."""
    record = repository.get_case(session, case_id)
    if record is None:
        raise HTTPException(status_code=404, detail=f"Case {case_id} not found.")
    return record


@router.get("/cases", response_model=CaseListResponse)
def list_cases(
    session: SessionDep,
    status: str | None = None,
    q: str | None = None,
    sort: str = "days_overdue_desc",
) -> CaseListResponse:
    """Return cases with results computed live, filtered and sorted at read time."""
    if status is not None and status not in VALID_STATUSES:
        raise HTTPException(
            status_code=422,
            detail=f"status must be one of: {', '.join(VALID_STATUSES)}.",
        )
    if sort not in VALID_SORTS:
        raise HTTPException(
            status_code=422,
            detail=f"sort must be one of: {', '.join(VALID_SORTS)}.",
        )
    views = []
    for record in repository.list_cases(session):
        if q and not matches_query(record, q):
            continue
        view = build_case_view(record)
        if status is not None and view.result.status != status:
            continue
        views.append(view)
    views.sort(key=lambda view: sort_key(view, sort))
    items = views[:200]
    return CaseListResponse(items=items, count=len(items))


@router.post("/cases", response_model=CaseView, status_code=201)
def create_case(body: CreateCaseRequest, session: SessionDep) -> CaseView | JSONResponse:
    """Create a non-demo case, compute its result, and write CREATED then CALCULATED."""
    case_input = body.input
    problem = case_id_error(case_input.case_id)
    if problem is not None:
        raise HTTPException(status_code=422, detail=problem)
    _reject_future_date(case_input.detention_start_date)
    try:
        record = repository.create_case(
            session,
            case_input,
            is_demo=False,
            source_document_id=body.source_document_id,
        )
    except repository.CaseExistsError as exc:
        return JSONResponse(
            status_code=409,
            content={
                "error": {"code": "CASE_EXISTS", "message": str(exc), "details": {}},
            },
        )
    result = calculate_eligibility(case_input)
    view = CaseView(case=record, result=result)
    write_audit_event(session, "CREATED", record, case_input, result)
    write_audit_event(session, "CALCULATED", record, case_input, result)
    return view


@router.get("/cases/{case_id}", response_model=CaseView)
def get_case(case_id: str, session: SessionDep) -> CaseView:
    """Return one case with a freshly computed result, or 404."""
    record = _require_case(session, case_id)
    return build_case_view(record)


@router.patch("/cases/{case_id}", response_model=CaseView)
def patch_case(case_id: str, body: PatchCaseRequest, session: SessionDep) -> CaseView:
    """Merge a partial input update, recalculate, and write the audit trail."""
    record = _require_case(session, case_id)
    updates = body.model_dump(exclude_unset=True)
    reviewed = updates.pop("reviewed", None)
    if "case_id" in updates and updates["case_id"] != record.case_id:
        raise HTTPException(status_code=422, detail="case_id cannot be changed.")
    merged = merge_case_input(record, updates)
    _reject_future_date(merged.detention_start_date)
    reviewed_before = record.reviewed
    updated = repository.update_case_inputs(session, case_id, merged, reviewed=reviewed)
    result = calculate_eligibility(merged)
    view = CaseView(case=updated, result=result)
    write_audit_event(session, "EDITED", updated, merged, result)
    write_audit_event(session, "CALCULATED", updated, merged, result)
    if reviewed is True and not reviewed_before:
        write_audit_event(session, "REVIEWED", updated, merged, result)
    return view


@router.delete("/cases/{case_id}", status_code=204)
def delete_case(case_id: str, session: SessionDep) -> Response:
    """Delete a demo case only; 404 when missing, 403 for a non-demo case."""
    try:
        repository.delete_demo_case(session, case_id)
    except repository.CaseNotFoundError:
        raise HTTPException(status_code=404, detail=f"Case {case_id} not found.") from None
    except repository.NotDemoCaseError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from None
    return Response(status_code=204)


@router.get("/cases/{case_id}/application.pdf")
def get_application_pdf(case_id: str, session: SessionDep) -> Response:
    """Return the draft Section 479(3) application PDF, or 409 APPLICATION_NOT_AVAILABLE."""
    record = _require_case(session, case_id)
    result = build_case_view(record).result
    try:
        pdf_bytes = build_application_pdf(record, result)
    except ApplicationNotAvailableError as exc:
        return JSONResponse(
            status_code=409,
            content={
                "error": {
                    "code": "APPLICATION_NOT_AVAILABLE",
                    "message": str(exc),
                    "details": {"status": result.status},
                }
            },
        )
    write_audit_event(session, "APPLICATION_GENERATED", record, record_to_input(record), result)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{application_filename(record.case_id)}"'
        },
    )


@router.get("/cases/{case_id}/audit", response_model=AuditListResponse)
def list_case_audit(case_id: str, session: SessionDep) -> AuditListResponse:
    """Return the audit rows for one case, newest first, with parsed JSON payloads."""
    record = _require_case(session, case_id)
    rows = repository.list_audit(session, record.id)
    return AuditListResponse(items=[AuditItem(**audit_item(row)) for row in rows])

"""Meta routes (P6-a): /api/stats, /api/sections and /api/evaluation.

Stats are computed live from all cases with today's date. Sections come from
the engine's law table. Evaluation returns the repo-root evaluation/results.json
contents, or {"available": false} when no run exists. The evaluation path is
built from __file__, never from the environment.
"""

from __future__ import annotations

import json
from datetime import date
from pathlib import Path
from typing import Annotated, Any

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlmodel import Session

from app.api.routes_cases_helpers import record_to_input
from app.db import repository
from app.db.session import get_session
from app.engine import term_math
from app.engine.rules import calculate_eligibility
from app.engine.sections import SectionRecord, get_table
from app.schemas import Act

router = APIRouter(prefix="/api", tags=["meta"])

SessionDep = Annotated[Session, Depends(get_session)]

# backend/app/api/routes_meta.py -> repo root is three parents up.
EVALUATION_RESULTS_PATH = Path(__file__).resolve().parents[3] / "evaluation" / "results.json"


class StatsResponse(BaseModel):
    """Body for GET /api/stats."""

    total: int
    overdue: int
    due_soon: int
    needs_review: int
    not_yet: int
    not_eligible: int
    as_of_date: date


class SectionItem(BaseModel):
    """One row of GET /api/sections."""

    act: Act
    section: str
    title: str
    max_term_label: str
    life_or_death_option: bool
    verified: bool
    source_url: str


def _max_term_label(record: SectionRecord) -> str:
    """Return plain-English maximum term, or 'Life or death' for life/death offences."""
    if record.life_or_death_option:
        return "Life or death"
    if record.max_term is None:
        return "Unknown"
    return term_math.term_label(record.max_term)


def _section_matches(record: SectionRecord, needle: str) -> bool:
    """Case-insensitive substring match on act, section number or title."""
    if not needle:
        return True
    return (
        needle in record.section.lower()
        or needle in record.title.lower()
        or needle in record.act.lower()
    )


@router.get("/stats", response_model=StatsResponse)
def get_stats(session: SessionDep) -> StatsResponse:
    """Compute KPI counts live from all stored cases using today's date."""
    today = term_math.today_in_kolkata()
    counts = {
        "OVERDUE": 0,
        "DUE_SOON": 0,
        "NEEDS_REVIEW": 0,
        "NOT_YET": 0,
        "NOT_ELIGIBLE": 0,
    }
    records = repository.list_cases(session)
    for record in records:
        result = calculate_eligibility(record_to_input(record), today=today)
        counts[result.status] += 1
    return StatsResponse(
        total=len(records),
        overdue=counts["OVERDUE"],
        due_soon=counts["DUE_SOON"],
        needs_review=counts["NEEDS_REVIEW"],
        not_yet=counts["NOT_YET"],
        not_eligible=counts["NOT_ELIGIBLE"],
        as_of_date=today,
    )


@router.get("/sections", response_model=list[SectionItem])
def list_sections(query: str | None = None, act: str | None = None) -> list[SectionItem]:
    """Return the law table rows, optionally filtered by query text and act."""
    needle = query.strip().lower() if query else ""
    act_filter = act.strip().upper() if act else None
    items: list[SectionItem] = []
    for record in get_table().sections:
        if act_filter is not None and record.act != act_filter:
            continue
        if not _section_matches(record, needle):
            continue
        items.append(
            SectionItem(
                act=record.act,
                section=record.section,
                title=record.title,
                max_term_label=_max_term_label(record),
                life_or_death_option=record.life_or_death_option,
                verified=record.verified,
                source_url=record.source_url,
            )
        )
    return items


@router.get("/evaluation")
def get_evaluation() -> dict[str, Any]:
    """Return evaluation/results.json contents, or {"available": false} when absent."""
    if not EVALUATION_RESULTS_PATH.is_file():
        return {"available": False}
    return json.loads(EVALUATION_RESULTS_PATH.read_text(encoding="utf-8"))

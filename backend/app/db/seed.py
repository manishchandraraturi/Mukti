"""Seed loader for the 12 fictional demo cases (requirement ADD-07, SRC-26).

Docs/schema.md section 4: the seed loads only when DEMO_MODE is true and the
cases table is empty. Demo data lives only in backend/data/seed_cases.json and
every row is inserted with is_demo = 1. demo_mode is read through get_settings,
never from os.environ directly.

Seed rows store detention_days_ago instead of a fixed date, so the demo cases
keep the same statuses on every day the app starts (P2-c). The start date is
today minus that many days.
"""

from __future__ import annotations

import json
from datetime import date, timedelta
from pathlib import Path

from pydantic import BaseModel, ConfigDict, Field
from sqlmodel import Session, select

from app.config import get_settings
from app.db import repository
from app.db.models import Case
from app.engine import term_math
from app.schemas import CaseInput, SectionRef

SEED_PATH = Path(__file__).resolve().parents[2] / "data" / "seed_cases.json"


class SeedCase(BaseModel):
    """One row of seed_cases.json: CaseInput fields plus days-ago and is_demo."""

    model_config = ConfigDict(extra="forbid")

    case_id: str
    accused_alias: str
    court: str | None = None
    fir_number: str | None = None
    sections: list[SectionRef] = Field(min_length=1)
    detention_days_ago: int
    first_time_offender: bool | None = None
    delay_by_accused_days: int = Field(0, ge=0)
    other_cases_pending: bool | None = None
    is_demo: bool = True

    def to_case_input(self, today: date) -> CaseInput:
        """Build the CaseInput with detention_start_date = today - days_ago."""
        values = self.model_dump(exclude={"is_demo", "detention_days_ago"})
        start = today - timedelta(days=self.detention_days_ago)
        return CaseInput(**values, detention_start_date=start)


def _read_seed_rows(today: date) -> list[CaseInput]:
    """Read, validate and label-check every seed row before any insert."""
    raw_rows = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    inputs: list[CaseInput] = []
    for item in raw_rows:
        row = SeedCase.model_validate(item)
        if row.is_demo is not True:
            raise ValueError(f"Seed row {row.case_id} must have is_demo true.")
        if row.detention_days_ago < 0:
            raise ValueError(
                f"Seed row {row.case_id} has negative detention_days_ago "
                f"({row.detention_days_ago}); it must be zero or more."
            )
        inputs.append(row.to_case_input(today))
    return inputs


def load_seed(session: Session, today: date | None = None) -> int:
    """Insert the demo cases into an empty database in demo mode.

    ``today`` defaults to today in Asia/Kolkata; each row's detention start is
    today minus its detention_days_ago. Returns the number of rows inserted (0
    when demo mode is off or the cases table already has a row). Never mixes
    demo rows with existing data.
    """
    settings = get_settings()
    if not settings.demo_mode:
        return 0
    if session.exec(select(Case).limit(1)).first() is not None:
        return 0
    as_of = term_math.resolve_today(today)
    inputs = _read_seed_rows(as_of)
    for case_input in inputs:
        repository.create_case(session, case_input, is_demo=True)
    return len(inputs)

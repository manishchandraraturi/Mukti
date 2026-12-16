"""Seed loader for the 12 fictional demo cases (requirement ADD-07, SRC-26).

Docs/schema.md section 4: the seed loads only when DEMO_MODE is true and the
cases table is empty. Demo data lives only in backend/data/seed_cases.json and
every row is inserted with is_demo = 1. demo_mode is read through get_settings,
never from os.environ directly.
"""

from __future__ import annotations

import json
from pathlib import Path

from sqlmodel import Session, select

from app.config import get_settings
from app.db import repository
from app.db.models import Case
from app.schemas import CaseInput

SEED_PATH = Path(__file__).resolve().parents[2] / "data" / "seed_cases.json"


class SeedCase(CaseInput):
    """One row of seed_cases.json: CaseInput fields plus the is_demo label."""

    is_demo: bool = True


def _read_seed_rows() -> list[CaseInput]:
    """Read, validate and label-check every seed row before any insert."""
    raw_rows = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    inputs: list[CaseInput] = []
    for item in raw_rows:
        row = SeedCase.model_validate(item)
        if row.is_demo is not True:
            raise ValueError(f"Seed row {row.case_id} must have is_demo true.")
        inputs.append(CaseInput.model_validate(row.model_dump(exclude={"is_demo"})))
    return inputs


def load_seed(session: Session) -> int:
    """Insert the demo cases into an empty database in demo mode.

    Returns the number of rows inserted (0 when demo mode is off or the cases
    table already has a row). Never mixes demo rows with existing data.
    """
    settings = get_settings()
    if not settings.demo_mode:
        return 0
    if session.exec(select(Case).limit(1)).first() is not None:
        return 0
    inputs = _read_seed_rows()
    for case_input in inputs:
        repository.create_case(session, case_input, is_demo=True)
    return len(inputs)

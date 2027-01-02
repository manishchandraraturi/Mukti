"""Seed tests for backend/data/seed_cases.json and app.db.seed (P2-b, P2-c).

Seed rows store detention_days_ago; load_seed sets each start date to today
minus those days. The coverage test loads the seed with an explicit today and
runs the real engine with the same today for three frozen dates
(2026-12-15, 2027-06-01, 2028-02-29), so statuses and reason codes do not
drift with the real date. SECTION_UNVERIFIED only shows up when
require_verified_sections is true, so it is checked on DEMO-0010 with that
setting switched on.
"""

from __future__ import annotations

import json
from datetime import date, timedelta
from pathlib import Path

import pytest
from sqlmodel import Session, select

from app.config import Settings
from app.db import seed as seed_module
from app.db.models import Case
from app.db.repository import create_case, list_cases
from app.db.seed import SEED_PATH, load_seed
from app.engine import rules, term_math
from app.engine.rules import calculate_eligibility
from app.schemas import CaseInput, CaseRecord, SectionRef

FROZEN_DATES = [date(2026, 12, 15), date(2027, 6, 1), date(2028, 2, 29)]
ALL_STATUSES = {"OVERDUE", "DUE_SOON", "NOT_YET", "NEEDS_REVIEW", "NOT_ELIGIBLE"}
ALL_REASONS = {
    "MULTIPLE_OFFENCES_479_2",
    "OTHER_CASES_PENDING_479_2",
    "FIRST_TIME_UNKNOWN",
    "OTHER_CASES_UNKNOWN",
    "SECTION_UNKNOWN",
    "SECTION_UNVERIFIED",
    "LIFE_OR_DEATH_OFFENCE",
    "EXCEEDS_MAX_TERM",
}


def patch_seed_settings(monkeypatch: pytest.MonkeyPatch, demo_mode: bool) -> None:
    """Make load_seed read the requested demo_mode through get_settings."""
    monkeypatch.setattr(seed_module, "get_settings", lambda: Settings(demo_mode=demo_mode))


def patch_engine_settings(monkeypatch: pytest.MonkeyPatch, require_verified: bool) -> None:
    """Make the engine read the requested require_verified_sections flag."""
    monkeypatch.setattr(
        rules,
        "get_settings",
        lambda: Settings(due_soon_days=30, require_verified_sections=require_verified),
    )


def record_to_input(record: CaseRecord) -> CaseInput:
    """Convert a stored CaseRecord back into the CaseInput the engine takes."""
    return CaseInput(
        case_id=record.case_id,
        accused_alias=record.accused_alias,
        court=record.court,
        fir_number=record.fir_number,
        sections=record.sections,
        detention_start_date=record.detention_start_date,
        first_time_offender=record.first_time_offender,
        delay_by_accused_days=record.delay_by_accused_days,
        other_cases_pending=record.other_cases_pending,
    )


def test_seed_file_has_twelve_labelled_fictional_cases() -> None:
    """The seed file has 12 rows, DEMO-0001..0012, is_demo true, fictional aliases."""
    rows = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    assert len(rows) == 12
    assert [row["case_id"] for row in rows] == [f"DEMO-{i:04d}" for i in range(1, 13)]
    assert all(row["is_demo"] is True for row in rows)
    assert all("fictional" in row["accused_alias"].lower() for row in rows)


def test_seed_rows_use_non_negative_days_ago_not_fixed_dates() -> None:
    """Every row has an integer detention_days_ago >= 0 and no detention_start_date."""
    rows = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    for row in rows:
        assert "detention_start_date" not in row
        days_ago = row["detention_days_ago"]
        assert isinstance(days_ago, int) and not isinstance(days_ago, bool)
        assert days_ago >= 0


def test_seed_sections_exist_except_one_unknown_for_section_unknown() -> None:
    """Every seed section is in sections.json, except IPC 999 used for SECTION_UNKNOWN."""
    rows = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    law = json.loads((SEED_PATH.parent / "sections.json").read_text(encoding="utf-8"))
    known = {(item["act"], item["section"]) for item in law["sections"]}
    used = {(section["act"], section["section"]) for row in rows for section in row["sections"]}
    assert used - known == {("IPC", "999")}


def test_seed_loads_on_empty_db(session: Session, monkeypatch: pytest.MonkeyPatch) -> None:
    """load_seed inserts the 12 demo rows on an empty database and does not repeat."""
    patch_seed_settings(monkeypatch, demo_mode=True)
    assert load_seed(session) == 12
    records = list_cases(session)
    assert len(records) == 12
    assert all(record.is_demo is True for record in records)
    assert load_seed(session) == 0
    assert len(session.exec(select(Case)).all()) == 12


def test_seed_start_date_is_today_minus_days_ago(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    """With today given, each start date equals today minus that row's days_ago."""
    patch_seed_settings(monkeypatch, demo_mode=True)
    today = date(2027, 6, 1)
    rows = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    days_by_case = {row["case_id"]: row["detention_days_ago"] for row in rows}

    assert load_seed(session, today=today) == 12
    records = {record.case_id: record for record in list_cases(session)}
    for case_id, days_ago in days_by_case.items():
        assert records[case_id].detention_start_date == today - timedelta(days=days_ago)
    assert records["DEMO-0011"].detention_start_date == date(2027, 4, 2)


def test_seed_with_today_omitted_uses_today_in_kolkata(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    """load_seed with today omitted inserts 12 rows dated from today in Kolkata."""
    patch_seed_settings(monkeypatch, demo_mode=True)
    before = term_math.today_in_kolkata()
    assert load_seed(session) == 12
    after = term_math.today_in_kolkata()
    records = {record.case_id: record for record in list_cases(session)}
    days_ago = next(
        row["detention_days_ago"]
        for row in json.loads(SEED_PATH.read_text(encoding="utf-8"))
        if row["case_id"] == "DEMO-0001"
    )
    allowed = {before - timedelta(days=days_ago), after - timedelta(days=days_ago)}
    assert records["DEMO-0001"].detention_start_date in allowed


def test_seed_rejects_negative_days_ago(
    session: Session, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    """A row with negative detention_days_ago raises a clear error and inserts nothing."""
    patch_seed_settings(monkeypatch, demo_mode=True)
    rows = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    rows[0]["detention_days_ago"] = -1
    bad_path = tmp_path / "bad_seed.json"
    bad_path.write_text(json.dumps(rows), encoding="utf-8")
    monkeypatch.setattr(seed_module, "SEED_PATH", bad_path)

    with pytest.raises(ValueError, match="negative detention_days_ago"):
        load_seed(session, today=date(2026, 12, 15))
    assert session.exec(select(Case)).all() == []


def test_seed_does_not_load_when_demo_mode_is_false(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    """DEMO_MODE false inserts nothing, even on an empty database."""
    patch_seed_settings(monkeypatch, demo_mode=False)
    assert load_seed(session) == 0
    assert session.exec(select(Case)).all() == []


def test_seed_does_not_load_when_cases_table_is_not_empty(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    """An existing case stops the seed, so demo rows never mix with other data."""
    patch_seed_settings(monkeypatch, demo_mode=True)
    existing = CaseInput(
        case_id="REAL-0001",
        accused_alias="Accused R (fictional)",
        sections=[SectionRef(act="IPC", section="379")],
        detention_start_date=date(2026, 1, 10),
    )
    create_case(session, existing, is_demo=False)
    assert load_seed(session) == 0
    records = list_cases(session)
    assert [record.case_id for record in records] == ["REAL-0001"]


@pytest.mark.parametrize("today", FROZEN_DATES)
def test_seed_covers_all_statuses_and_reason_codes(
    session: Session, monkeypatch: pytest.MonkeyPatch, today: date
) -> None:
    """Loaded with a frozen today, the seed covers 5 statuses and 8 reason codes."""
    patch_seed_settings(monkeypatch, demo_mode=True)
    assert load_seed(session, today=today) == 12
    records = list_cases(session)

    patch_engine_settings(monkeypatch, require_verified=False)
    statuses: set[str] = set()
    reasons: set[str] = set()
    for record in records:
        result = calculate_eligibility(record_to_input(record), today)
        statuses.add(result.status)
        reasons.update(reason.code for reason in result.reasons)

    assert statuses == ALL_STATUSES
    assert "SECTION_UNVERIFIED" not in reasons

    patch_engine_settings(monkeypatch, require_verified=True)
    unverified = next(record for record in records if record.case_id == "DEMO-0010")
    unverified_result = calculate_eligibility(record_to_input(unverified), today)
    assert unverified_result.status == "NEEDS_REVIEW"
    reasons.update(reason.code for reason in unverified_result.reasons)

    assert reasons == ALL_REASONS

"""Core Section 479 formula tests (requirement SRC-22).

The law table is replaced by a small test table so every maximum term is fixed:
3 years (IPC 379), 7 years (IPC 420), 1 month (IPC 341), 2 years (IPC 504) and a
life/death row (IPC 302). The real backend/data/sections.json is not used here.
"""

from __future__ import annotations

from datetime import date, datetime
from zoneinfo import ZoneInfo

import pytest

from app.config import Settings
from app.engine import rules
from app.engine.sections import MaxTerm, SectionNotFound, SectionRecord
from app.engine.term_math import ceil_div
from app.schemas import CaseInput, SectionRef

TERMS = {
    "379": (3, 0, 0),
    "420": (7, 0, 0),
    "341": (0, 1, 0),
    "504": (2, 0, 0),
    "302": None,
}
SOURCE_URL = "https://www.indiacode.nic.in/"


def _record(section: str) -> SectionRecord:
    years, months, days = TERMS[section] or (0, 0, 0)
    return SectionRecord(
        act="IPC",
        section=section,
        title=f"Test section {section}",
        max_term=None if TERMS[section] is None else MaxTerm(years=years, months=months, days=days),
        life_or_death_option=TERMS[section] is None,
        source_url=SOURCE_URL,
        verified=False,
    )


@pytest.fixture
def table(monkeypatch: pytest.MonkeyPatch) -> dict[tuple[str, str], SectionRecord]:
    records = {(record.act, record.section): record for record in map(_record, TERMS)}

    def fake_lookup(ref: SectionRef) -> SectionRecord:
        try:
            return records[(ref.act, ref.section)]
        except KeyError:
            raise SectionNotFound(ref) from None

    monkeypatch.setattr(rules, "lookup", fake_lookup)
    monkeypatch.setattr(
        rules,
        "get_settings",
        lambda: Settings(due_soon_days=30, require_verified_sections=False),
    )
    return records


def _case(
    sections: list[str],
    start: date,
    *,
    first_time: bool | None = True,
    delay: int = 0,
    other_cases: bool | None = False,
) -> CaseInput:
    return CaseInput(
        case_id="TEST-1",
        accused_alias="Test Person",
        sections=[SectionRef(act="IPC", section=section) for section in sections],
        detention_start_date=start,
        first_time_offender=first_time,
        delay_by_accused_days=delay,
        other_cases_pending=other_cases,
    )


def test_v1_first_time_offender_uses_one_third(table) -> None:
    result = rules.calculate_eligibility(_case(["379"], date(2026, 1, 10)), date(2027, 2, 1))
    assert result.status == "OVERDUE"
    assert result.threshold == "ONE_THIRD"
    assert result.provisional is False
    assert result.eligible_date == date(2027, 1, 10)
    assert result.one_third_date == date(2027, 1, 10)
    assert result.one_half_date == date(2027, 7, 12)
    assert result.max_term_end_date == date(2029, 1, 9)
    assert result.days_overdue == 22
    assert result.days_in_custody == 387
    assert result.max_punishment_days == 1095
    assert result.max_punishment_label == "3 years"
    assert result.reasons == []


def test_v2_other_undertrial_uses_one_half(table) -> None:
    result = rules.calculate_eligibility(
        _case(["420"], date(2025, 3, 1), first_time=False), date(2026, 12, 5)
    )
    assert result.status == "NOT_YET"
    assert result.threshold == "ONE_HALF"
    assert result.eligible_date == date(2028, 8, 30)
    assert result.days_overdue == -634
    assert result.days_in_custody == 644


def test_v3_delay_days_move_the_date(table) -> None:
    result = rules.calculate_eligibility(
        _case(["379"], date(2026, 1, 10), delay=45), date(2027, 2, 1)
    )
    assert result.status == "DUE_SOON"
    assert result.eligible_date == date(2027, 2, 24)
    assert result.days_overdue == -23


def test_v4_exceeds_max_term_keeps_overdue(table) -> None:
    result = rules.calculate_eligibility(
        _case(["341"], date(2026, 11, 1), first_time=False), date(2026, 12, 5)
    )
    assert result.status == "OVERDUE"
    assert result.eligible_date == date(2026, 11, 16)
    assert result.days_overdue == 19
    assert result.days_in_custody == 34
    assert result.provisional is False
    assert [reason.code for reason in result.reasons] == ["EXCEEDS_MAX_TERM"]


def test_v5_exact_boundary_day_is_overdue(table) -> None:
    result = rules.calculate_eligibility(
        _case(["504"], date(2026, 1, 1), first_time=False), date(2027, 1, 1)
    )
    assert result.status == "OVERDUE"
    assert result.eligible_date == date(2027, 1, 1)
    assert result.days_overdue == 0


def test_one_day_before_boundary_is_due_soon(table) -> None:
    result = rules.calculate_eligibility(
        _case(["504"], date(2026, 1, 1), first_time=False), date(2026, 12, 31)
    )
    assert result.status == "DUE_SOON"
    assert result.days_overdue == -1


def test_delay_shifts_all_three_dates(table) -> None:
    base = rules.calculate_eligibility(_case(["379"], date(2026, 1, 10)), date(2027, 1, 9))
    delayed = rules.calculate_eligibility(
        _case(["379"], date(2026, 1, 10), delay=10), date(2027, 1, 9)
    )
    assert delayed.one_third_date == date(2027, 1, 20)
    assert delayed.one_half_date == date(2027, 7, 22)
    assert delayed.max_term_end_date == date(2029, 1, 19)
    assert (delayed.one_third_date - base.one_third_date).days == 10


def test_life_or_death_offence_is_not_eligible(table) -> None:
    result = rules.calculate_eligibility(
        _case(["302"], date(2025, 1, 1), first_time=False), date(2026, 1, 1)
    )
    assert result.status == "NOT_ELIGIBLE"
    assert result.provisional is False
    assert result.days_in_custody == 365
    assert result.threshold is None
    assert result.eligible_date is None
    assert result.one_third_date is None
    assert result.one_half_date is None
    assert result.max_term_end_date is None
    assert result.days_overdue is None
    assert [reason.code for reason in result.reasons] == ["LIFE_OR_DEATH_OFFENCE"]


def test_life_or_death_has_working_and_note(table) -> None:
    result = rules.calculate_eligibility(
        _case(["302"], date(2025, 1, 1), first_time=False), date(2026, 1, 1)
    )
    assert result.working
    assert any("excludes such an offence" in step.text for step in result.working)
    assert any("does not cover" in note for note in result.legal_notes)


def test_unknown_section_needs_review(table) -> None:
    result = rules.calculate_eligibility(
        _case(["999"], date(2026, 1, 1), first_time=False), date(2026, 12, 5)
    )
    assert result.status == "NEEDS_REVIEW"
    assert result.provisional is True
    assert result.eligible_date is None
    assert result.days_overdue is None
    assert "SECTION_UNKNOWN" in [reason.code for reason in result.reasons]
    assert result.working


def test_start_after_today_computes_normally(table) -> None:
    result = rules.calculate_eligibility(_case(["379"], date(2026, 2, 1)), date(2026, 1, 1))
    assert result.days_in_custody == -31
    assert result.eligible_date == date(2027, 2, 1)
    assert result.status == "NOT_YET"
    assert "negative" in result.working[0].text


def test_leap_year_span_uses_365_day_years(table) -> None:
    result = rules.calculate_eligibility(
        _case(["379"], date(2024, 1, 1), first_time=True), date(2024, 12, 31)
    )
    assert result.one_third_date == date(2024, 12, 31)
    assert result.max_term_end_date == date(2026, 12, 31)
    assert result.days_in_custody == 365


def test_today_omitted_uses_kolkata_date(table) -> None:
    before = datetime.now(ZoneInfo("Asia/Kolkata")).date()
    result = rules.calculate_eligibility(_case(["379"], date(2026, 1, 10)))
    after = datetime.now(ZoneInfo("Asia/Kolkata")).date()
    assert result.as_of_date in {before, after}


def test_first_time_unknown_uses_earliest_date(table) -> None:
    result = rules.calculate_eligibility(
        _case(["379"], date(2026, 1, 10), first_time=None), date(2027, 2, 1)
    )
    assert result.threshold is None
    assert result.status == "NEEDS_REVIEW"
    assert result.eligible_date == result.one_third_date == date(2027, 1, 10)
    assert result.days_overdue == 22
    assert "FIRST_TIME_UNKNOWN" in [reason.code for reason in result.reasons]


def test_multiple_sections_use_longest_term(table) -> None:
    result = rules.calculate_eligibility(
        _case(["504", "379"], date(2026, 1, 10), first_time=False), date(2026, 12, 5)
    )
    assert result.max_punishment_days == 1095
    assert result.max_punishment_label == "3 years"
    assert result.status == "NEEDS_REVIEW"
    assert "MULTIPLE_OFFENCES_479_2" in [reason.code for reason in result.reasons]


def test_max_term_not_warned_at_exact_limit(table) -> None:
    result = rules.calculate_eligibility(
        _case(["341"], date(2026, 1, 1), first_time=False), date(2026, 1, 31)
    )
    assert result.days_in_custody == 30
    assert "EXCEEDS_MAX_TERM" not in [reason.code for reason in result.reasons]


def test_ceil_div_is_integer_ceiling() -> None:
    assert ceil_div(0, 3) == 0
    assert ceil_div(30, 3) == 10
    assert ceil_div(1095, 2) == 548
    assert ceil_div(10**18 + 1, 3) == (10**18 + 1 + 2) // 3


def test_unverified_section_adds_working_note_not_review(table) -> None:
    result = rules.calculate_eligibility(_case(["379"], date(2026, 1, 10)), date(2027, 2, 1))
    assert result.status == "OVERDUE"
    assert any("Not yet verified" in step.text for step in result.working)


def test_require_verified_sections_flags_review(table, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(
        rules,
        "get_settings",
        lambda: Settings(due_soon_days=30, require_verified_sections=True),
    )
    result = rules.calculate_eligibility(_case(["379"], date(2026, 1, 10)), date(2027, 2, 1))
    assert result.status == "NEEDS_REVIEW"
    assert "SECTION_UNVERIFIED" in [reason.code for reason in result.reasons]


def test_every_result_has_working_and_engine_version(table) -> None:
    cases = [
        rules.calculate_eligibility(_case(["379"], date(2026, 1, 10)), date(2027, 2, 1)),
        rules.calculate_eligibility(_case(["302"], date(2025, 1, 1)), date(2026, 1, 1)),
        rules.calculate_eligibility(_case(["999"], date(2026, 1, 1)), date(2026, 12, 5)),
    ]
    for result in cases:
        assert result.working
        assert [step.step for step in result.working] == list(range(1, len(result.working) + 1))
        assert result.engine_version == "mukti-rules-1.0.0"
        assert result.legal_notes

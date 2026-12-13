"""NEEDS_REVIEW reason tests (requirements ADD-02 and ADD-14).

One test per reason code, plus the rules that keep a case from being decided
silently: provisional dates, days overdue in review, several reasons at once,
the unverified working note, and EXCEEDS_MAX_TERM on an overdue case.

The law table is replaced by a small test table, as in test_core.py, so every
maximum term is fixed: 3 years (379), 7 years (420), 1 month (341), 2 years
(504) and a life/death row (302).
"""

from __future__ import annotations

from datetime import date

import pytest

from app.config import Settings
from app.engine import rules
from app.engine.sections import MaxTerm, SectionNotFound, SectionRecord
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


def _use_settings(monkeypatch: pytest.MonkeyPatch, require_verified: bool) -> None:
    monkeypatch.setattr(
        rules,
        "get_settings",
        lambda: Settings(due_soon_days=30, require_verified_sections=require_verified),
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
    _use_settings(monkeypatch, require_verified=False)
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


def _codes(result) -> list[str]:
    return [reason.code for reason in result.reasons]


def test_multiple_offences_reason(table) -> None:
    result = rules.calculate_eligibility(_case(["379", "504"], date(2026, 1, 10)), date(2027, 2, 1))
    assert "MULTIPLE_OFFENCES_479_2" in _codes(result)
    assert result.status == "NEEDS_REVIEW"
    assert result.provisional is True


def test_duplicate_same_section_is_one_offence(table) -> None:
    result = rules.calculate_eligibility(_case(["379", "379"], date(2026, 1, 10)), date(2027, 2, 1))
    assert "MULTIPLE_OFFENCES_479_2" not in _codes(result)
    assert result.reasons == []
    assert result.status == "OVERDUE"
    assert result.provisional is False


def test_other_cases_pending_reason(table) -> None:
    result = rules.calculate_eligibility(
        _case(["379"], date(2026, 1, 10), other_cases=True), date(2027, 2, 1)
    )
    assert "OTHER_CASES_PENDING_479_2" in _codes(result)
    assert "OTHER_CASES_UNKNOWN" not in _codes(result)
    assert result.status == "NEEDS_REVIEW"
    assert result.provisional is True


def test_other_cases_unknown_reason(table) -> None:
    result = rules.calculate_eligibility(
        _case(["379"], date(2026, 1, 10), other_cases=None), date(2027, 2, 1)
    )
    assert "OTHER_CASES_UNKNOWN" in _codes(result)
    assert "OTHER_CASES_PENDING_479_2" not in _codes(result)
    assert result.status == "NEEDS_REVIEW"
    assert result.provisional is True


def test_first_time_unknown_reason(table) -> None:
    result = rules.calculate_eligibility(
        _case(["379"], date(2026, 1, 10), first_time=None), date(2027, 2, 1)
    )
    assert "FIRST_TIME_UNKNOWN" in _codes(result)
    assert result.threshold is None
    assert result.status == "NEEDS_REVIEW"
    assert result.provisional is True


def test_section_unknown_reason(table) -> None:
    result = rules.calculate_eligibility(_case(["999"], date(2026, 1, 10)), date(2027, 2, 1))
    assert "SECTION_UNKNOWN" in _codes(result)
    assert result.status == "NEEDS_REVIEW"
    assert result.provisional is True
    assert result.one_third_date is None
    assert result.one_half_date is None
    assert result.eligible_date is None
    assert result.days_overdue is None


def test_section_unverified_reason(table, monkeypatch: pytest.MonkeyPatch) -> None:
    _use_settings(monkeypatch, require_verified=True)
    result = rules.calculate_eligibility(_case(["379"], date(2026, 1, 10)), date(2027, 2, 1))
    assert "SECTION_UNVERIFIED" in _codes(result)
    assert result.status == "NEEDS_REVIEW"
    assert result.provisional is True


def test_life_or_death_reason(table) -> None:
    result = rules.calculate_eligibility(
        _case(["302"], date(2025, 1, 1), first_time=False), date(2026, 1, 1)
    )
    assert _codes(result) == ["LIFE_OR_DEATH_OFFENCE"]
    assert result.status == "NOT_ELIGIBLE"
    assert result.provisional is False
    assert result.eligible_date is None
    assert result.days_overdue is None


def test_exceeds_max_term_reason(table) -> None:
    result = rules.calculate_eligibility(
        _case(["341"], date(2026, 11, 1), first_time=False), date(2026, 12, 5)
    )
    assert "EXCEEDS_MAX_TERM" in _codes(result)
    assert result.status == "OVERDUE"
    assert result.provisional is False
    assert result.days_in_custody == 34
    assert result.max_punishment_days == 30


def test_review_keeps_provisional_dates(table) -> None:
    result = rules.calculate_eligibility(
        _case(["379"], date(2026, 1, 10), first_time=None), date(2027, 2, 1)
    )
    assert result.status == "NEEDS_REVIEW"
    assert result.one_third_date == date(2027, 1, 10)
    assert result.one_half_date == date(2027, 7, 12)
    assert result.max_term_end_date == date(2029, 1, 9)
    assert result.max_punishment_label == "3 years"


def test_review_fills_days_overdue_from_provisional_date(table) -> None:
    overdue = rules.calculate_eligibility(
        _case(["379"], date(2026, 1, 10), first_time=None), date(2027, 2, 1)
    )
    assert overdue.eligible_date == date(2027, 1, 10)
    assert overdue.days_overdue == 22
    early = rules.calculate_eligibility(
        _case(["379"], date(2026, 1, 10), first_time=None), date(2026, 12, 1)
    )
    assert early.days_overdue == -40
    assert early.status == "NEEDS_REVIEW"


def test_several_reasons_at_once(table) -> None:
    result = rules.calculate_eligibility(
        _case(["379", "504"], date(2026, 1, 10), first_time=None, other_cases=None),
        date(2027, 2, 1),
    )
    codes = _codes(result)
    assert set(codes) == {
        "MULTIPLE_OFFENCES_479_2",
        "OTHER_CASES_UNKNOWN",
        "FIRST_TIME_UNKNOWN",
    }
    assert result.status == "NEEDS_REVIEW"
    assert result.provisional is True


def test_unverified_note_when_require_flag_is_false(table) -> None:
    result = rules.calculate_eligibility(_case(["379"], date(2026, 1, 10)), date(2027, 2, 1))
    assert "SECTION_UNVERIFIED" not in _codes(result)
    assert result.status == "OVERDUE"
    # rules.py words the note "Not yet verified against the official text".
    assert any("not yet verified" in step.text.lower() for step in result.working)


def test_exceeds_max_term_does_not_hide_overdue_status(table) -> None:
    result = rules.calculate_eligibility(
        _case(["341"], date(2026, 11, 1), first_time=False), date(2026, 12, 5)
    )
    assert result.status == "OVERDUE"
    assert result.days_overdue == 19
    assert result.provisional is False
    assert _codes(result) == ["EXCEEDS_MAX_TERM"]
    assert any("maximum term" in step.text for step in result.working)


def test_every_review_result_has_working_and_version(table) -> None:
    cases = [
        _case(["379", "504"], date(2026, 1, 10)),
        _case(["999"], date(2026, 1, 10)),
        _case(["379"], date(2026, 1, 10), first_time=None, other_cases=None),
    ]
    for case in cases:
        result = rules.calculate_eligibility(case, date(2027, 2, 1))
        assert result.status == "NEEDS_REVIEW"
        assert result.working
        assert result.engine_version == "mukti-rules-1.0.0"
        assert result.reasons

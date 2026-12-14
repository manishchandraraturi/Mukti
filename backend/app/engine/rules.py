"""Section 479 eligibility calculator (requirement SRC-22).

The law is docs/law-rules.md; the steps are those of docs/architecture.md
section 8. The function is pure: it reads the law table and the settings, and
never the database or the network. Every result carries its working in plain
English so a human can check every date.

This slice builds the core formula only. The dedicated review-reason tests
(ADD-02) arrive in P3-c; the reason codes are already produced here because the
calculator cannot give an honest status without them.
"""

from __future__ import annotations

from datetime import date

from app.config import Settings, get_settings
from app.engine.explain import (
    LEGAL_NOTES,
    LIFE_NOTE,
    numbered,
    text_exceeds,
    text_life,
    text_sections,
    text_status,
    text_term,
    text_threshold,
    text_today,
)
from app.engine.sections import MaxTerm, SectionNotFound, SectionRecord, lookup
from app.engine.term_math import TermDates, compute_term, longest_term, resolve_today
from app.schemas import (
    ENGINE_VERSION,
    CaseInput,
    EligibilityResult,
    Reason,
    SectionRef,
    Status,
    Threshold,
)


def calculate_eligibility(case: CaseInput, today: date | None = None) -> EligibilityResult:
    """Return the Section 479 result for ``case`` as of ``today`` (Asia/Kolkata if None)."""
    return _calculate(case, resolve_today(today))


def _calculate(case: CaseInput, as_of: date) -> EligibilityResult:
    """Compute one result for a fixed as-of date."""
    settings = get_settings()
    custody = (as_of - case.detention_start_date).days
    resolved, unverified, section_reasons = _resolve_sections(case.sections, settings)
    reasons = _case_reasons(case) + section_reasons
    working = [text_today(case, as_of, custody), text_sections(resolved, unverified)]

    if any(record.life_or_death_option for record in resolved):
        working.append(text_life(resolved))
        return _life_result(as_of, custody, working)

    if resolved:
        working.append(
            "No section found in the law table carries death or life imprisonment as a "
            "possible punishment, so Section 479(1) applies."
        )
    term = longest_term(resolved)
    if term is None:
        return _no_term_result(as_of, custody, reasons, working)
    return _term_result(case, as_of, custody, term, reasons, working, settings)


def _term_result(
    case: CaseInput,
    as_of: date,
    custody: int,
    term: MaxTerm,
    reasons: list[Reason],
    working: list[str],
    settings: Settings,
) -> EligibilityResult:
    """Run steps 3 to 12 for a case with a known maximum term."""
    dates = compute_term(case.detention_start_date, case.delay_by_accused_days, term)
    working.extend(text_term(dates, case))
    threshold = _threshold(case.first_time_offender)
    eligible = _eligible_date(dates, threshold)
    days_overdue = (as_of - eligible).days
    status: Status = "NEEDS_REVIEW" if reasons else _status(days_overdue, settings.due_soon_days)
    working.append(text_threshold(threshold, eligible))
    working.append(text_status(status, days_overdue, settings.due_soon_days))
    extra = _exceeds_reason(custody, dates, case.delay_by_accused_days)
    if extra is not None:
        reasons.append(extra)
        working.append(text_exceeds(custody, dates, case.delay_by_accused_days))
    return EligibilityResult(
        status=status,
        provisional=status == "NEEDS_REVIEW",
        threshold=threshold,
        max_punishment_label=dates.label,
        max_punishment_days=dates.max_days,
        one_third_date=dates.one_third_date,
        one_half_date=dates.one_half_date,
        eligible_date=eligible,
        max_term_end_date=dates.max_term_end_date,
        days_in_custody=custody,
        days_overdue=days_overdue,
        reasons=reasons,
        legal_notes=list(LEGAL_NOTES),
        working=numbered(working),
        engine_version=ENGINE_VERSION,
        as_of_date=as_of,
    )


def _resolve_sections(
    refs: list[SectionRef], settings: Settings
) -> tuple[list[SectionRecord], list[str], list[Reason]]:
    """Look up every section; report unknown and unverified ones (step 1)."""
    resolved: list[SectionRecord] = []
    unverified: list[str] = []
    reasons: list[Reason] = []
    for ref in refs:
        try:
            record = lookup(ref)
        except SectionNotFound:
            reasons.append(
                Reason(
                    code="SECTION_UNKNOWN",
                    message=(
                        f"Section {ref.act} {ref.section} is not in the law table, so its "
                        "maximum term is unknown."
                    ),
                )
            )
            continue
        resolved.append(record)
        if not record.verified:
            label = f"{record.act} {record.section}"
            if settings.require_verified_sections:
                reasons.append(
                    Reason(
                        code="SECTION_UNVERIFIED",
                        message=f"Section {label} is not yet verified against the official text.",
                    )
                )
            elif label not in unverified:
                unverified.append(label)
    return resolved, unverified, reasons


def _case_reasons(case: CaseInput) -> list[Reason]:
    """Return the review reasons that come from the case inputs alone (step 8)."""
    reasons: list[Reason] = []
    distinct = {(ref.act, ref.section) for ref in case.sections}
    if len(distinct) > 1:
        reasons.append(
            Reason(
                code="MULTIPLE_OFFENCES_479_2",
                message=(
                    f"{len(distinct)} different offence sections are listed, so Section "
                    "479(2) may apply."
                ),
            )
        )
    if case.other_cases_pending is True:
        reasons.append(
            Reason(
                code="OTHER_CASES_PENDING_479_2",
                message="Other cases are pending against the person, so Section 479(2) may apply.",
            )
        )
    elif case.other_cases_pending is None:
        reasons.append(
            Reason(
                code="OTHER_CASES_UNKNOWN",
                message="It is not known if other cases are pending against the person.",
            )
        )
    if case.first_time_offender is None:
        reasons.append(
            Reason(
                code="FIRST_TIME_UNKNOWN",
                message="It is not known if the person is a first-time offender.",
            )
        )
    return reasons


def _threshold(first_time: bool | None) -> Threshold | None:
    """One-third for a first-time offender, one-half otherwise, None if unknown (step 6)."""
    if first_time is True:
        return "ONE_THIRD"
    if first_time is False:
        return "ONE_HALF"
    return None


def _eligible_date(dates: TermDates, threshold: Threshold | None) -> date:
    """Use the threshold date; when the status is unknown use the earliest possible date."""
    if threshold == "ONE_HALF":
        return dates.one_half_date
    return dates.one_third_date


def _status(days_overdue: int, due_soon_days: int) -> Status:
    """Map days overdue to OVERDUE, DUE_SOON or NOT_YET (step 9)."""
    if days_overdue >= 0:
        return "OVERDUE"
    if -due_soon_days <= days_overdue:
        return "DUE_SOON"
    return "NOT_YET"


def _exceeds_reason(custody: int, dates: TermDates, delay_days: int) -> Reason | None:
    """Add EXCEEDS_MAX_TERM when custody is longer than the maximum term (step 10)."""
    limit = dates.max_days + delay_days
    if custody <= limit:
        return None
    return Reason(
        code="EXCEEDS_MAX_TERM",
        message=(
            f"Custody of {custody} days is longer than the maximum term of {limit} days, "
            "so the third proviso to Section 479(1) applies."
        ),
    )


def _life_result(as_of: date, custody: int, working: list[str]) -> EligibilityResult:
    """Return NOT_ELIGIBLE for an offence that carries death or life imprisonment (step 2)."""
    reasons = [
        Reason(
            code="LIFE_OR_DEATH_OFFENCE",
            message=(
                "A listed offence carries death or life imprisonment as a possible "
                "punishment, so Section 479(1) does not cover this case."
            ),
        )
    ]
    return EligibilityResult(
        status="NOT_ELIGIBLE",
        provisional=False,
        threshold=None,
        max_punishment_label=None,
        max_punishment_days=None,
        one_third_date=None,
        one_half_date=None,
        eligible_date=None,
        max_term_end_date=None,
        days_in_custody=custody,
        days_overdue=None,
        reasons=reasons,
        legal_notes=[*LEGAL_NOTES, LIFE_NOTE],
        working=numbered(working),
        engine_version=ENGINE_VERSION,
        as_of_date=as_of,
    )


def _no_term_result(
    as_of: date, custody: int, reasons: list[Reason], working: list[str]
) -> EligibilityResult:
    """Return NEEDS_REVIEW when no listed section has a known maximum term."""
    working.append("No maximum term is known, so no threshold or release date can be calculated.")
    return EligibilityResult(
        status="NEEDS_REVIEW",
        provisional=True,
        threshold=None,
        max_punishment_label=None,
        max_punishment_days=None,
        one_third_date=None,
        one_half_date=None,
        eligible_date=None,
        max_term_end_date=None,
        days_in_custody=custody,
        days_overdue=None,
        reasons=reasons,
        legal_notes=list(LEGAL_NOTES),
        working=numbered(working),
        engine_version=ENGINE_VERSION,
        as_of_date=as_of,
    )

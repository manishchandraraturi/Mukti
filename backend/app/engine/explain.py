"""Plain-English working steps for the Section 479 calculator.

Everything the user reads in the ``working`` list is built here, so that
``rules.py`` stays under the 300-line rule and each sentence has one home.
The numbers in every sentence are the real numbers of the calculation.
"""

from __future__ import annotations

from datetime import date

from app.engine.sections import SectionRecord
from app.engine.term_math import TermDates
from app.schemas import CaseInput, Status, Threshold, WorkingStep

LEGAL_NOTES = [
    "Eligibility means the person can be considered for release and the Jail "
    "Superintendent can file the Section 479(3) application. It is not an "
    "automatic release.",
    "The court may order continued detention for reasons recorded in writing "
    "(second proviso to Section 479(1) of the BNSS).",
    "A first-time offender is released on bond; any other undertrial is released "
    "on bail (first proviso to Section 479(1) of the BNSS).",
]
LIFE_NOTE = (
    "The offence carries death or life imprisonment as a possible punishment, so "
    "Section 479(1) does not cover this person."
)


def text_today(case: CaseInput, as_of: date, custody: int) -> str:
    """Explain the as-of date and the custody count."""
    text = (
        f"Today is {as_of.isoformat()} and detention started on "
        f"{case.detention_start_date.isoformat()}: {custody} days in custody."
    )
    if custody < 0:
        text += (
            " The start date is after today, so the count is negative and the inputs need a check."
        )
    return text


def text_sections(resolved: list[SectionRecord], unverified: list[str]) -> str:
    """Explain which sections were found and which are not yet verified."""
    if not resolved:
        return "No listed offence section was found in the law table."
    labels = ", ".join(f"{record.act} {record.section}" for record in resolved)
    text = f"Sections found in the law table: {labels}."
    if unverified:
        text += f" Not yet verified against the official text: {', '.join(unverified)}."
    return text


def text_life(resolved: list[SectionRecord]) -> str:
    """Explain why the case stops at the life/death exclusion."""
    labels = ", ".join(
        f"{record.act} {record.section}" for record in resolved if record.life_or_death_option
    )
    return (
        f"Possible punishment includes death or life imprisonment for: {labels}. "
        "Section 479(1) excludes such an offence, so the calculation stops here."
    )


def text_term(dates: TermDates, case: CaseInput) -> list[str]:
    """Explain steps 3 to 5 with the actual numbers."""
    start = case.detention_start_date.isoformat()
    delay = case.delay_by_accused_days
    return [
        f"The longest maximum term is {dates.label}, which is {dates.max_days} days using "
        "365 days per year and 30 days per month.",
        f"One-third is rounded up to {dates.one_third_days} days and one-half to "
        f"{dates.one_half_days} days.",
        f"Delay by the accused of {delay} days is added to every date.",
        f"One-third date: start {start} + {dates.one_third_days} days + {delay} delay days "
        f"= {dates.one_third_date.isoformat()}.",
        f"One-half date: start {start} + {dates.one_half_days} days + {delay} delay days "
        f"= {dates.one_half_date.isoformat()}.",
        f"Maximum term end: start {start} + {dates.max_days} days + {delay} delay days "
        f"= {dates.max_term_end_date.isoformat()}.",
    ]


def text_threshold(threshold: Threshold | None, eligible: date) -> str:
    """Explain which threshold applies and the date it gives (step 6)."""
    if threshold == "ONE_THIRD":
        return (
            "The person is a first-time offender, so the one-third date applies: "
            f"eligible on {eligible.isoformat()}."
        )
    if threshold == "ONE_HALF":
        return (
            "The person is not a first-time offender, so the one-half date applies: "
            f"eligible on {eligible.isoformat()}."
        )
    return (
        "It is not known if the person is a first-time offender. The earliest possible "
        f"date, the one-third date, is shown as provisional: {eligible.isoformat()}."
    )


def text_status(status: Status, days_overdue: int, due_soon_days: int) -> str:
    """Explain the status and the days overdue (step 9)."""
    if status == "OVERDUE":
        return f"The threshold date has passed. Days overdue: {days_overdue}."
    if status == "DUE_SOON":
        return (
            f"The threshold date is {abs(days_overdue)} days away, inside the "
            f"{due_soon_days}-day warning window."
        )
    if status == "NEEDS_REVIEW":
        return (
            "A human must review this case before the dates are final. Provisional days "
            f"overdue: {days_overdue} (negative means the date is still to come)."
        )
    return (
        f"The threshold date is {abs(days_overdue)} days away, outside the "
        f"{due_soon_days}-day warning window."
    )


def text_exceeds(custody: int, dates: TermDates, delay_days: int) -> str:
    """Explain the maximum-term warning (step 10)."""
    limit = dates.max_days + delay_days
    return (
        f"Custody of {custody} days is already longer than the maximum term of {limit} "
        "days, so no detention beyond the maximum term is allowed (third proviso)."
    )


def numbered(texts: list[str]) -> list[WorkingStep]:
    """Number the plain-English working steps from 1."""
    return [WorkingStep(step=index, text=text) for index, text in enumerate(texts, start=1)]

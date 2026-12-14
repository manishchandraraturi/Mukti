"""Term arithmetic for the Section 479 calculator (docs/architecture.md section 8).

The law table stores a maximum term as years, months and days. This module turns
that into one day count and the three dates the engine needs. It is kept apart
from ``rules.py`` so every function stays short and the formulas are in one place.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

from app.engine.sections import MaxTerm, SectionRecord

# The conversion agreed in docs/law-rules.md section 4 (assumption A-05).
YEAR_DAYS = 365
MONTH_DAYS = 30
KOLKATA = ZoneInfo("Asia/Kolkata")


def ceil_div(value: int, divisor: int) -> int:
    """Return value / divisor rounded up, using integer maths only.

    Float division loses precision on large day counts, so the ceiling is done
    with integers: -(-value // divisor) is the smallest multiple of divisor that
    is at least value.
    """
    return -(-value // divisor)


def term_days(term: MaxTerm) -> int:
    """Return the maximum term as a number of days."""
    return term.years * YEAR_DAYS + term.months * MONTH_DAYS + term.days


def term_label(term: MaxTerm) -> str:
    """Return a plain-English label such as ``3 years`` or ``1 month``."""
    parts: list[str] = []
    for amount, unit in ((term.years, "year"), (term.months, "month"), (term.days, "day")):
        if amount:
            parts.append(f"{amount} {unit}" + ("" if amount == 1 else "s"))
    return " and ".join(parts) if parts else "0 days"


def today_in_kolkata() -> date:
    """Return today's date in the Asia/Kolkata calendar."""
    return datetime.now(KOLKATA).date()


def resolve_today(today: date | None) -> date:
    """Use the date passed in, or today in Asia/Kolkata when it is omitted."""
    return today if today is not None else today_in_kolkata()


def longest_term(records: list[SectionRecord]) -> MaxTerm | None:
    """Return the longest maximum term among the resolved sections."""
    best: MaxTerm | None = None
    for record in records:
        if record.max_term is None:
            continue
        if best is None or term_days(record.max_term) > term_days(best):
            best = record.max_term
    return best


@dataclass(frozen=True)
class TermDates:
    """The maximum term and the three dates derived from it."""

    label: str
    max_days: int
    one_third_days: int
    one_half_days: int
    one_third_date: date
    one_half_date: date
    max_term_end_date: date


def compute_term(start: date, delay_days: int, term: MaxTerm) -> TermDates:
    """Apply the formulas of docs/architecture.md section 8 steps 3 to 5."""
    max_days = term_days(term)
    one_third_days = ceil_div(max_days, 3)
    one_half_days = ceil_div(max_days, 2)
    shift = timedelta(days=delay_days)
    return TermDates(
        label=term_label(term),
        max_days=max_days,
        one_third_days=one_third_days,
        one_half_days=one_half_days,
        one_third_date=start + timedelta(days=one_third_days) + shift,
        one_half_date=start + timedelta(days=one_half_days) + shift,
        max_term_end_date=start + timedelta(days=max_days) + shift,
    )

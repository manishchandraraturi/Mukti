"""Indian day-first date parsing and custody-keyword proximity matching."""

from __future__ import annotations

import re
from dataclasses import dataclass
from datetime import date

MONTH_MAP: dict[str, int] = {
    "jan": 1,
    "january": 1,
    "feb": 2,
    "february": 2,
    "mar": 3,
    "march": 3,
    "apr": 4,
    "april": 4,
    "may": 5,
    "jun": 6,
    "june": 6,
    "jul": 7,
    "july": 7,
    "aug": 8,
    "august": 8,
    "sep": 9,
    "sept": 9,
    "september": 9,
    "oct": 10,
    "october": 10,
    "nov": 11,
    "november": 11,
    "dec": 12,
    "december": 12,
}

NUMERIC_DATE_RE = re.compile(r"\b(\d{1,2})[./-](\d{1,2})[./-](\d{4})\b")
TEXT_DATE_RE = re.compile(
    r"\b(\d{1,2})(?:st|nd|rd|th)?\s+"
    r"(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|"
    r"Jul(?:y)?|Aug(?:ust)?|Sep(?:t|tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)"
    r",?\s+(\d{4})\b",
    re.IGNORECASE,
)
CUSTODY_PHRASE_RE = re.compile(
    r"\b(?:arrested\s+on|taken\s+into\s+custody(?:\s+on)?|in\s+custody\s+since|"
    r"date\s+of\s+arrest|detained\s+since)\b",
    re.IGNORECASE,
)


@dataclass(frozen=True)
class DateCandidate:
    """Valid parsed date with exact character offsets in the source text."""

    iso: str
    start: int
    end: int
    raw: str


def _safe_iso_date(year: int, month: int, day: int) -> str | None:
    """Return ISO YYYY-MM-DD when calendar date is valid, else None."""
    try:
        return date(year, month, day).isoformat()
    except ValueError:
        return None


def find_date_candidates(text: str) -> list[DateCandidate]:
    """Find all valid Indian day-first dates in text with character offsets."""
    candidates: list[DateCandidate] = []
    for match in NUMERIC_DATE_RE.finditer(text):
        day, month, year = int(match.group(1)), int(match.group(2)), int(match.group(3))
        iso = _safe_iso_date(year, month, day)
        if iso is not None:
            candidates.append(
                DateCandidate(iso=iso, start=match.start(), end=match.end(), raw=match.group(0)),
            )

    for match in TEXT_DATE_RE.finditer(text):
        day = int(match.group(1))
        month = MONTH_MAP.get(match.group(2).lower())
        year = int(match.group(3))
        if month is not None:
            iso = _safe_iso_date(year, month, day)
            if iso is not None:
                candidates.append(
                    DateCandidate(
                        iso=iso,
                        start=match.start(),
                        end=match.end(),
                        raw=match.group(0),
                    ),
                )
    return candidates


def extract_detention_start_date(text: str) -> DateCandidate | None:
    """Return the valid date nearest to a custody/arrest keyword phrase."""
    candidates = find_date_candidates(text)
    if not candidates:
        return None

    best: tuple[int, DateCandidate] | None = None
    for kw_match in CUSTODY_PHRASE_RE.finditer(text):
        kw_end = kw_match.end()
        kw_start = kw_match.start()
        for candidate in candidates:
            if candidate.start >= kw_end and candidate.start - kw_end <= 120:
                distance = candidate.start - kw_end
            elif kw_start >= candidate.end and kw_start - candidate.end <= 40:
                distance = (kw_start - candidate.end) + 1000
            else:
                continue
            if best is None or distance < best[0]:
                best = (distance, candidate)

    return best[1] if best is not None else None

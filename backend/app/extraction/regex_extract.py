"""Deterministic offline regex extraction for court order text."""

from __future__ import annotations

import re
from typing import Any, Literal

from pydantic import BaseModel, Field

from app.extraction.regex_dates import extract_detention_start_date
from app.extraction.regex_sections import extract_sections

MAX_TEXT_CHARS = 200_000

CASE_ID_RE = re.compile(
    r"\b(?:Bail\s+Application|Criminal\s+Misc(?:\.|ellaneous)?|Cr\.?\s*Misc\.?|"
    r"Sessions\s+Case|S\.?\s*C\.?|G\.?\s*R\.?|C\.?\s*C\.?|B\.?\s*A\.?|Case)"
    r"\s*(?:No\.?|Number|#)?\s*[:\-]?\s*([A-Z0-9][A-Z0-9\-/]{1,30}\d)\b",
    re.IGNORECASE,
)
ACCUSED_RE = re.compile(
    r"\b(?:In\s+re|Accused(?:\s+person)?|Applicant|Petitioner)\s*[:\-]\s*"
    r"([A-Za-z][A-Za-z0-9 .()'/-]{1,80}?)"
    r"(?=\s*(?:,|\n|;|u/s|under|S/o|D/o|W/o|aged|r/o|$))",
    re.IGNORECASE,
)
COURT_RE = re.compile(
    r"\b((?:In\s+the\s+Court\s+of\s+|Court\s+of\s+(?:the\s+)?|"
    r"(?:Principal\s+|Additional\s+)?(?:Sessions|District\s+and\s+Sessions)\s+Judge|"
    r"(?:Chief\s+)?Judicial\s+Magistrate)[^\n.;]{2,100})",
    re.IGNORECASE,
)
FIR_RE = re.compile(
    r"\b(?:FIR|F\.I\.R\.|Crime)\b\s*(?:No\.?|Number)?\s*[:\-]?\s*"
    r"([A-Z0-9\-/]*\d[A-Z0-9\-/]*(?:\s+of\s+\d{4})?)\b",
    re.IGNORECASE,
)
FIRST_TIME_TRUE_RE = re.compile(
    r"\b(?:first[-\s]time\s+offender|no\s+previous\s+conviction|"
    r"not\s+been\s+convicted\s+earlier|no\s+criminal\s+antecedents)\b",
    re.IGNORECASE,
)
FIRST_TIME_FALSE_RE = re.compile(
    r"\b(?:previously\s+convicted|has\s+previous\s+conviction|"
    r"repeat\s+offender|prior\s+conviction)\b",
    re.IGNORECASE,
)
OTHER_CASES_FALSE_RE = re.compile(
    r"\b(?:no\s+other\s+(?:criminal\s+)?case\s+(?:is\s+)?pending|"
    r"no\s+pending\s+cases)\b",
    re.IGNORECASE,
)
OTHER_CASES_TRUE_RE = re.compile(
    r"\b(?:other\s+(?:criminal\s+)?cases?\s+pending|involved\s+in\s+another\s+case)\b",
    re.IGNORECASE,
)
DELAY_RE = re.compile(
    r"\b(?:adjournment\s+sought\s+by\s+the\s+accused\s+for\s+(\d+)\s+days|"
    r"delay\s+of\s+(\d+)\s+days\s+caused\s+by\s+the\s+accused|"
    r"delay\s+attributable\s+to\s+the\s+accused\s*[:\-]?\s*(\d+)\s+days)\b",
    re.IGNORECASE,
)


class EvidenceSpan(BaseModel):
    """Exact character span in source text supporting an extracted value."""

    start: int
    end: int
    text: str


class ExtractedField(BaseModel):
    """Extracted CaseInput field with confidence, provenance, and evidence."""

    value: Any | None
    confidence: float
    source: Literal["regex", "llm", "merged", "default", "missing"]
    evidence: EvidenceSpan | None = None


class RegexExtractionResult(BaseModel):
    """Structured output of deterministic regex extraction."""

    fields: dict[str, ExtractedField]
    warnings: list[str] = Field(default_factory=list)


def _missing_field() -> ExtractedField:
    """Return a canonical missing field."""
    return ExtractedField(value=None, confidence=0.0, source="missing", evidence=None)


def _extract_group_field(text: str, pattern: re.Pattern[str]) -> ExtractedField:
    """Extract first regex group match with exact character evidence span."""
    match = pattern.search(text)
    if match is None:
        return _missing_field()
    value = match.group(1).strip(" .,:;")
    if not value:
        return _missing_field()
    start, end = match.start(1), match.end(1)
    return ExtractedField(
        value=value,
        confidence=0.9,
        source="regex",
        evidence=EvidenceSpan(start=start, end=end, text=text[start:end]),
    )


def _extract_bool_field(
    text: str,
    true_re: re.Pattern[str],
    false_re: re.Pattern[str],
    *,
    check_false_first: bool = False,
) -> ExtractedField:
    """Extract boolean flag from positive/negative keyword phrases."""
    checks: list[tuple[bool, re.Pattern[str]]] = (
        [(False, false_re), (True, true_re)]
        if check_false_first
        else [(True, true_re), (False, false_re)]
    )
    for value, pattern in checks:
        match = pattern.search(text)
        if match is not None:
            start, end = match.start(), match.end()
            return ExtractedField(
                value=value,
                confidence=0.9,
                source="regex",
                evidence=EvidenceSpan(start=start, end=end, text=text[start:end]),
            )
    return _missing_field()


def _extract_delay_field(text: str) -> ExtractedField:
    """Sum accused-caused delay days, defaulting to 0 at 0.5 confidence if absent."""
    matches = list(DELAY_RE.finditer(text))
    if not matches:
        return ExtractedField(value=0, confidence=0.5, source="default", evidence=None)

    total_days = 0
    for match in matches:
        raw_num = next(group for group in match.groups() if group is not None)
        total_days += int(raw_num)

    first = matches[0]
    start, end = first.start(), first.end()
    return ExtractedField(
        value=total_days,
        confidence=0.9,
        source="regex",
        evidence=EvidenceSpan(start=start, end=end, text=text[start:end]),
    )


def regex_extract(text: str) -> RegexExtractionResult:
    """Extract all CaseInput fields deterministically from court order text."""
    if len(text) > MAX_TEXT_CHARS:
        raise ValueError(f"Order text exceeds maximum length of {MAX_TEXT_CHARS} characters.")

    warnings: list[str] = []
    sec_res = extract_sections(text)
    if sec_res.sections and sec_res.start is not None and sec_res.end is not None:
        sec_conf = 0.4 if sec_res.has_missing_act else 0.9
        if sec_res.has_missing_act:
            warnings.append("Section mention missing act (BNS/IPC); manual selection required.")
        sections_field = ExtractedField(
            value=sec_res.sections,
            confidence=sec_conf,
            source="regex",
            evidence=EvidenceSpan(
                start=sec_res.start,
                end=sec_res.end,
                text=text[sec_res.start : sec_res.end],
            ),
        )
    else:
        sections_field = _missing_field()

    date_cand = extract_detention_start_date(text)
    if date_cand is not None:
        date_field = ExtractedField(
            value=date_cand.iso,
            confidence=0.9,
            source="regex",
            evidence=EvidenceSpan(
                start=date_cand.start,
                end=date_cand.end,
                text=text[date_cand.start : date_cand.end],
            ),
        )
    else:
        date_field = _missing_field()

    fields: dict[str, ExtractedField] = {
        "case_id": _extract_group_field(text, CASE_ID_RE),
        "accused_alias": _extract_group_field(text, ACCUSED_RE),
        "court": _extract_group_field(text, COURT_RE),
        "fir_number": _extract_group_field(text, FIR_RE),
        "sections": sections_field,
        "detention_start_date": date_field,
        "first_time_offender": _extract_bool_field(text, FIRST_TIME_TRUE_RE, FIRST_TIME_FALSE_RE),
        "other_cases_pending": _extract_bool_field(
            text,
            OTHER_CASES_TRUE_RE,
            OTHER_CASES_FALSE_RE,
            check_false_first=True,
        ),
        "delay_by_accused_days": _extract_delay_field(text),
    }
    return RegexExtractionResult(fields=fields, warnings=warnings)

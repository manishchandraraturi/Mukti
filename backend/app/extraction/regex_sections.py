"""Regex extraction and normalization for BNS and IPC offence sections."""

from __future__ import annotations

import re
from dataclasses import dataclass

SECTION_ITEM_PATTERN = r"\d{1,3}(?:\([0-9A-Za-z]+\))*"
SECTION_LIST_PATTERN = rf"{SECTION_ITEM_PATTERN}(?:\s*(?:,|and|&)\s*{SECTION_ITEM_PATTERN})*"

EXPLICIT_ACT_RE = re.compile(
    rf"\b(?:u/ss?|under\s+sections?|sections?|sec\.?|s\.)\s+"
    rf"({SECTION_LIST_PATTERN})\s*(?:of\s+(?:the\s+)?)?\b(IPC|BNS)\b(?:\s*,?\s*2023)?",
    re.IGNORECASE,
)

AMBIGUOUS_SECTION_RE = re.compile(
    rf"\b(?:u/ss?|under\s+sections?|sections?|sec\.?)\s+({SECTION_LIST_PATTERN})",
    re.IGNORECASE,
)


@dataclass(frozen=True)
class SectionMatchResult:
    """Extracted section references with span and missing-act flag."""

    sections: list[dict[str, str | None]]
    start: int | None
    end: int | None
    raw_text: str | None
    has_missing_act: bool


def _split_section_numbers(raw_list: str) -> list[str]:
    """Split comma/and-separated section numbers into normalized tokens."""
    parts = re.split(r"\s*(?:,|and|&)\s*", raw_list.strip(), flags=re.IGNORECASE)
    return [part.strip() for part in parts if part.strip()]


def _overlaps(span: tuple[int, int], covered: list[tuple[int, int]]) -> bool:
    """Return True if span overlaps any already-covered explicit-act span."""
    return any(span[0] < end and span[1] > start for start, end in covered)


def extract_sections(text: str) -> SectionMatchResult:
    """Extract and deduplicate BNS/IPC section mentions with act ambiguity detection."""
    seen: set[tuple[str | None, str]] = set()
    sections: list[dict[str, str | None]] = []
    covered_spans: list[tuple[int, int]] = []
    first_span: tuple[int, int] | None = None
    has_missing_act = False

    for match in EXPLICIT_ACT_RE.finditer(text):
        act = match.group(2).upper()
        covered_spans.append((match.start(), match.end()))
        if first_span is None:
            first_span = (match.start(), match.end())
        for sec in _split_section_numbers(match.group(1)):
            key = (act, sec)
            if key not in seen:
                seen.add(key)
                sections.append({"act": act, "section": sec})

    for match in AMBIGUOUS_SECTION_RE.finditer(text):
        if _overlaps((match.start(), match.end()), covered_spans):
            continue
        has_missing_act = True
        if first_span is None:
            first_span = (match.start(), match.end())
        for sec in _split_section_numbers(match.group(1)):
            key = (None, sec)
            if key not in seen:
                seen.add(key)
                sections.append({"act": None, "section": sec})

    if first_span is None:
        return SectionMatchResult(
            sections=[],
            start=None,
            end=None,
            raw_text=None,
            has_missing_act=False,
        )

    return SectionMatchResult(
        sections=sections,
        start=first_span[0],
        end=first_span[1],
        raw_text=text[first_span[0] : first_span[1]],
        has_missing_act=has_missing_act,
    )

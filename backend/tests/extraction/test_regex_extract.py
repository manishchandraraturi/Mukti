"""Tests for deterministic offline regex extraction and evidence spans."""

from __future__ import annotations

from pathlib import Path

import pytest

from app.extraction.regex_extract import (
    MAX_TEXT_CHARS,
    RegexExtractionResult,
    regex_extract,
)

SAMPLE_ORDERS: list[dict[str, object]] = [
    {
        "text": (
            "FICTIONAL SAMPLE\n"
            "In the Court of Chief Judicial Magistrate, Pune.\n"
            "Bail Application No. BA-104/2026\n"
            "In re: Accused A (fictional), S/o Ramesh.\n"
            "FIR No. 123/2025 registered under sections 323, 506 IPC and u/s 379 IPC.\n"
            "The accused was arrested on 10/01/2026 and remains in custody.\n"
            "The applicant is a first-time offender and no other case is pending against him.\n"
            "An adjournment sought by the accused for 15 days was recorded in May, "
            "and a further adjournment sought by the accused for 30 days occurred in June.\n"
        ),
        "case_id": "BA-104/2026",
        "accused_alias": "Accused A (fictional)",
        "fir_number": "123/2025",
        "detention_start_date": "2026-01-10",
        "first_time_offender": True,
        "other_cases_pending": False,
        "delay_by_accused_days": 45,
        "sections": [
            {"act": "IPC", "section": "323"},
            {"act": "IPC", "section": "506"},
            {"act": "IPC", "section": "379"},
        ],
    },
    {
        "text": (
            "FICTIONAL SAMPLE\n"
            "Additional Sessions Judge, Lucknow\n"
            "Sessions Case No. SC-88/2026\n"
            "Applicant: Accused B (fictional)\n"
            "Crime No. 45 of 2024 for offences under Section 303(2) BNS "
            "and Section 103(1) of BNS, 2023.\n"
            "The applicant was taken into custody on 12th March, 2026.\n"
            "Record shows the applicant was previously convicted and has other cases pending.\n"
            "There was a delay of 20 days caused by the accused.\n"
        ),
        "case_id": "SC-88/2026",
        "accused_alias": "Accused B (fictional)",
        "fir_number": "45 of 2024",
        "detention_start_date": "2026-03-12",
        "first_time_offender": False,
        "other_cases_pending": True,
        "delay_by_accused_days": 20,
        "sections": [
            {"act": "BNS", "section": "303(2)"},
            {"act": "BNS", "section": "103(1)"},
        ],
    },
    {
        "text": (
            "FICTIONAL SAMPLE\n"
            "Court of the Judicial Magistrate First Class, Jaipur.\n"
            "Criminal Misc. No. CRM-19/2025\n"
            "Petitioner: Accused C (fictional)\n"
            "FIR No. 77/2024 u/ss 420 and 468 of IPC.\n"
            "Date of arrest: 01.02.2025.\n"
            "The petitioner has no criminal antecedents, though involved in another case.\n"
            "Delay attributable to the accused: 10 days.\n"
        ),
        "case_id": "CRM-19/2025",
        "accused_alias": "Accused C (fictional)",
        "fir_number": "77/2024",
        "detention_start_date": "2025-02-01",
        "first_time_offender": True,
        "other_cases_pending": True,
        "delay_by_accused_days": 10,
        "sections": [
            {"act": "IPC", "section": "420"},
            {"act": "IPC", "section": "468"},
        ],
    },
]


def _assert_valid_evidence_spans(text: str, result: RegexExtractionResult) -> None:
    """Verify every evidence span slices the exact substring in source text."""
    for name, field in result.fields.items():
        if field.source == "regex":
            assert field.evidence is not None, f"{name} missing evidence span"
            assert field.evidence.text != "", f"{name} has empty evidence text"
            sliced = text[field.evidence.start : field.evidence.end]
            assert sliced == field.evidence.text, f"{name} span mismatch"


def test_regex_extract_fictional_samples() -> None:
    """Extract all expected fields with exact evidence spans from sample orders."""
    for sample in SAMPLE_ORDERS:
        text = str(sample["text"])
        result = regex_extract(text)
        _assert_valid_evidence_spans(text, result)

        assert result.fields["case_id"].value == sample["case_id"]
        assert result.fields["accused_alias"].value == sample["accused_alias"]
        assert result.fields["court"].value is not None
        assert result.fields["fir_number"].value == sample["fir_number"]
        assert result.fields["detention_start_date"].value == sample["detention_start_date"]
        assert result.fields["first_time_offender"].value is sample["first_time_offender"]
        assert result.fields["other_cases_pending"].value is sample["other_cases_pending"]
        assert result.fields["delay_by_accused_days"].value == sample["delay_by_accused_days"]
        assert result.fields["sections"].value == sample["sections"]
        assert result.fields["sections"].confidence == 0.9


def test_corpus_orders_if_present() -> None:
    """Run extraction across corpus/orders/order_01..10.txt when present on branch."""
    corpus_dir = Path(__file__).resolve().parents[3] / "corpus" / "orders"
    order_files = sorted(corpus_dir.glob("order_*.txt"))[:10]
    if not order_files:
        pytest.skip("corpus/orders not yet merged on main; covered by fictional sample tests.")

    for path in order_files:
        text = path.read_text(encoding="utf-8")
        result = regex_extract(text)
        _assert_valid_evidence_spans(text, result)


def test_missing_act_caps_section_confidence() -> None:
    """Section mention missing IPC/BNS caps confidence at <= 0.4 and emits a warning."""
    text = "FICTIONAL SAMPLE\nAccused X is charged u/s 379.\n"
    result = regex_extract(text)
    _assert_valid_evidence_spans(text, result)
    assert result.fields["sections"].value == [{"act": None, "section": "379"}]
    assert result.fields["sections"].confidence <= 0.4
    assert result.warnings


def test_missing_custody_keywords_returns_missing_date() -> None:
    """Date with no arrest/custody keywords must not be guessed as detention_start_date."""
    text = "FICTIONAL SAMPLE\nOrder dated 05/05/2026 in Bail Application No. BA-12/2026.\n"
    result = regex_extract(text)
    date_field = result.fields["detention_start_date"]
    assert date_field.value is None
    assert date_field.confidence == 0.0
    assert date_field.source == "missing"
    assert date_field.evidence is None


def test_no_delay_phrase_returns_default_zero() -> None:
    """Absence of delay phrase returns 0 with source='default' and confidence=0.5."""
    text = "FICTIONAL SAMPLE\nAccused arrested on 10/01/2026 u/s 379 IPC.\n"
    result = regex_extract(text)
    delay_field = result.fields["delay_by_accused_days"]
    assert delay_field.value == 0
    assert delay_field.confidence == 0.5
    assert delay_field.source == "default"
    assert delay_field.evidence is None


def test_oversized_text_raises_value_error() -> None:
    """Input exceeding 200,000 characters raises ValueError."""
    oversized = "A" * (MAX_TEXT_CHARS + 1)
    with pytest.raises(ValueError, match="200000"):
        regex_extract(oversized)

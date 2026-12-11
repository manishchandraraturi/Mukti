"""Field-by-field merge rules combining regex and LLM extraction results."""

from __future__ import annotations

from app.extraction.llm_extract import LlmExtraction
from app.extraction.regex_extract import ExtractedField

STRING_FIELDS: tuple[str, ...] = ("case_id", "accused_alias", "court", "fir_number")
BOOL_FIELDS: tuple[str, ...] = ("first_time_offender", "other_cases_pending")


def _merge_sections(
    regex_field: ExtractedField,
    llm: LlmExtraction,
    warnings: list[str],
) -> ExtractedField:
    """Merge extracted offence sections per docs/architecture.md section 7."""
    regex_list: list[dict[str, str | None]] = list(regex_field.value or [])
    llm_list: list[dict[str, str | None]] = [
        {"act": item.act, "section": item.section.strip()} for item in llm.sections
    ]

    if not regex_list and not llm_list:
        return ExtractedField(value=[], confidence=0.0, source="missing", evidence=None)
    if not regex_list and llm_list:
        return ExtractedField(value=llm_list, confidence=0.6, source="llm", evidence=None)
    if regex_list and not llm_list:
        return regex_field

    regex_set = {(item.get("act"), str(item.get("section", "")).strip()) for item in regex_list}
    llm_set = {(item.get("act"), str(item.get("section", "")).strip()) for item in llm_list}

    if regex_set == llm_set:
        return ExtractedField(
            value=regex_list,
            confidence=0.95,
            source="merged",
            evidence=regex_field.evidence,
        )

    if regex_set < llm_set or llm_set < regex_set:
        union = list(regex_list)
        seen = set(regex_set)
        for item in llm_list:
            key = (item.get("act"), str(item.get("section", "")).strip())
            if key not in seen:
                seen.add(key)
                union.append(item)
        warnings.append(
            "AI and regex section lists partially overlap; merged union requires review.",
        )
        return ExtractedField(
            value=union,
            confidence=0.6,
            source="merged",
            evidence=regex_field.evidence,
        )

    warnings.append("AI and regex extracted conflicting offence sections; regex retained.")
    return ExtractedField(
        value=regex_list,
        confidence=0.4,
        source="regex",
        evidence=regex_field.evidence,
    )


def _merge_date(
    regex_field: ExtractedField,
    llm: LlmExtraction,
    warnings: list[str],
) -> ExtractedField:
    """Merge detention_start_date where keyword-adjacent regex wins."""
    llm_iso = llm.detention_start_date.isoformat() if llm.detention_start_date else None
    if regex_field.source == "regex" and regex_field.value is not None:
        if llm_iso is None:
            return regex_field
        if llm_iso == regex_field.value:
            return ExtractedField(
                value=regex_field.value,
                confidence=0.95,
                source="merged",
                evidence=regex_field.evidence,
            )
        warnings.append("AI detention_start_date disagreed with regex date; regex retained.")
        return regex_field

    if regex_field.value is None and llm_iso is not None:
        return ExtractedField(value=llm_iso, confidence=0.6, source="llm", evidence=None)
    return regex_field


def _merge_bool(
    field_name: str,
    regex_field: ExtractedField,
    llm_val: bool | None,
    warnings: list[str],
) -> ExtractedField:
    """Merge boolean fields where regex wins and LLM may fill missing values."""
    if regex_field.value is not None:
        if llm_val is None:
            return regex_field
        if llm_val is regex_field.value:
            return ExtractedField(
                value=regex_field.value,
                confidence=0.95,
                source="merged",
                evidence=regex_field.evidence,
            )
        warnings.append(f"AI {field_name} disagreed with regex match; regex retained.")
        return regex_field

    if llm_val is not None:
        return ExtractedField(value=llm_val, confidence=0.6, source="llm", evidence=None)
    return regex_field


def _merge_delay(
    regex_field: ExtractedField,
    llm_val: int | None,
    warnings: list[str],
) -> ExtractedField:
    """Merge delay_by_accused_days, allowing positive LLM values to replace default 0."""
    if regex_field.source == "regex":
        if llm_val is None:
            return regex_field
        if llm_val == regex_field.value:
            return ExtractedField(
                value=regex_field.value,
                confidence=0.95,
                source="merged",
                evidence=regex_field.evidence,
            )
        warnings.append("AI delay_by_accused_days disagreed with regex match; regex retained.")
        return regex_field

    if llm_val is not None and llm_val > 0:
        return ExtractedField(value=llm_val, confidence=0.6, source="llm", evidence=None)
    return regex_field


def _merge_string(
    field_name: str,
    regex_field: ExtractedField,
    llm_raw: str | None,
    warnings: list[str],
) -> ExtractedField:
    """Merge string metadata fields where regex wins and LLM fills missing values."""
    llm_val = llm_raw.strip() if llm_raw else None
    if regex_field.value is not None:
        if not llm_val:
            return regex_field
        if llm_val.lower() == str(regex_field.value).strip().lower():
            return ExtractedField(
                value=regex_field.value,
                confidence=0.95,
                source="merged",
                evidence=regex_field.evidence,
            )
        warnings.append(f"AI {field_name} disagreed with regex match; regex retained.")
        return regex_field

    if llm_val:
        return ExtractedField(value=llm_val, confidence=0.6, source="llm", evidence=None)
    return regex_field


def merge_extractions(
    regex_fields: dict[str, ExtractedField],
    llm: LlmExtraction,
    warnings: list[str],
) -> dict[str, ExtractedField]:
    """Merge regex fields with validated LlmExtraction into final field map."""
    merged: dict[str, ExtractedField] = {}
    for name in STRING_FIELDS:
        merged[name] = _merge_string(name, regex_fields[name], getattr(llm, name), warnings)

    merged["sections"] = _merge_sections(regex_fields["sections"], llm, warnings)
    merged["detention_start_date"] = _merge_date(
        regex_fields["detention_start_date"],
        llm,
        warnings,
    )
    for name in BOOL_FIELDS:
        merged[name] = _merge_bool(name, regex_fields[name], getattr(llm, name), warnings)

    merged["delay_by_accused_days"] = _merge_delay(
        regex_fields["delay_by_accused_days"],
        llm.delay_by_accused_days,
        warnings,
    )
    return merged

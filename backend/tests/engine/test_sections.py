"""Tests for the offence-section law table (P3-a, requirement ADD-06)."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from app.engine import sections
from app.schemas import SectionRef


def _row(**overrides: object) -> dict[str, object]:
    """Return one valid row, with optional field overrides for a negative test."""
    row: dict[str, object] = {
        "act": "IPC",
        "section": "379",
        "title": "Punishment for theft",
        "max_term": {"years": 3, "months": 0, "days": 0},
        "life_or_death_option": False,
        "source_url": "https://www.indiacode.nic.in/",
        "verified": False,
        "verified_by": None,
        "verified_on": None,
        "notes": "test row",
    }
    row.update(overrides)
    return row


def _write(tmp_path: Path, payload: dict[str, object]) -> Path:
    """Write a law-table document to a temporary file and return its path."""
    path = tmp_path / "sections.json"
    path.write_text(json.dumps(payload), encoding="utf-8")
    return path


def _payload(rows: list[dict[str, object]], **overrides: object) -> dict[str, object]:
    """Build a whole law-table document around the given rows."""
    payload: dict[str, object] = {
        "schema_version": 1,
        "sections": rows,
        "ipc_to_bns": {str(row["section"]): "303(2)" for row in rows if row["act"] == "IPC"},
    }
    payload.update(overrides)
    return payload


def test_lookup_returns_shipped_row() -> None:
    record = sections.lookup(SectionRef(act="IPC", section="379"))
    assert record.title == "Punishment for theft"
    assert record.max_term is not None
    assert record.max_term.years == 3


def test_unknown_section_raises_section_not_found() -> None:
    with pytest.raises(sections.SectionNotFound) as excinfo:
        sections.lookup(SectionRef(act="IPC", section="9999"))
    assert "IPC section 9999" in str(excinfo.value)


def test_unknown_act_section_pair_raises_section_not_found() -> None:
    # IPC 379 is present, BNS 379 is not: the act must match too.
    with pytest.raises(sections.SectionNotFound):
        sections.lookup(SectionRef(act="BNS", section="379"))


def test_row_missing_source_url_is_rejected(tmp_path: Path) -> None:
    row = _row()
    del row["source_url"]
    with pytest.raises(sections.SectionLoadError, match="source_url is required"):
        sections.load_table(_write(tmp_path, _payload([row])))


def test_blank_source_url_is_rejected(tmp_path: Path) -> None:
    with pytest.raises(sections.SectionLoadError, match="source_url is required"):
        sections.load_table(_write(tmp_path, _payload([_row(source_url="   ")])))


def test_source_url_from_other_site_is_rejected(tmp_path: Path) -> None:
    row = _row(source_url="https://example.com/ipc")
    with pytest.raises(sections.SectionLoadError, match="must start with"):
        sections.load_table(_write(tmp_path, _payload([row])))


def test_life_or_death_row_may_omit_max_term(tmp_path: Path) -> None:
    row = _row(
        section="302", title="Punishment for murder", max_term=None, life_or_death_option=True
    )
    table = sections.load_table(_write(tmp_path, _payload([row])))
    assert table.sections[0].max_term is None
    assert table.sections[0].life_or_death_option is True


def test_missing_max_term_without_life_or_death_is_rejected(tmp_path: Path) -> None:
    row = _row(max_term=None, life_or_death_option=False)
    with pytest.raises(sections.SectionLoadError, match="max_term is required"):
        sections.load_table(_write(tmp_path, _payload([row])))


def test_zero_max_term_is_rejected(tmp_path: Path) -> None:
    row = _row(max_term={"years": 0, "months": 0, "days": 0})
    with pytest.raises(sections.SectionLoadError, match="all zeros"):
        sections.load_table(_write(tmp_path, _payload([row])))


def test_duplicate_section_is_rejected(tmp_path: Path) -> None:
    with pytest.raises(sections.SectionLoadError, match="listed twice"):
        sections.load_table(_write(tmp_path, _payload([_row(), _row()])))


def test_wrong_schema_version_is_rejected(tmp_path: Path) -> None:
    with pytest.raises(sections.SectionLoadError, match="schema_version"):
        sections.load_table(_write(tmp_path, _payload([_row()], schema_version=2)))


def test_verified_true_needs_a_reviewer(tmp_path: Path) -> None:
    row = _row(verified=True)
    with pytest.raises(sections.SectionLoadError, match="verified_by"):
        sections.load_table(_write(tmp_path, _payload([row])))


def test_ipc_to_bns_must_cover_every_ipc_row(tmp_path: Path) -> None:
    with pytest.raises(sections.SectionLoadError, match="ipc_to_bns"):
        sections.load_table(_write(tmp_path, _payload([_row()], ipc_to_bns={})))


def test_broken_json_is_rejected(tmp_path: Path) -> None:
    path = tmp_path / "sections.json"
    path.write_text("{not json", encoding="utf-8")
    with pytest.raises(sections.SectionLoadError, match="not valid JSON"):
        sections.load_table(path)


def test_shipped_table_loads_from_the_module_path() -> None:
    assert sections.DEFAULT_PATH.is_file()
    table = sections.get_table()
    assert table.schema_version == sections.SCHEMA_VERSION
    assert len(table.sections) >= 10


def test_every_shipped_row_is_unverified_and_has_a_source() -> None:
    for record in sections.get_table().sections:
        assert record.verified is False, f"{record.act} {record.section} is marked verified"
        assert record.verified_by is None
        assert record.verified_on is None
        assert record.source_url.startswith(sections.SOURCE_URL_PREFIX)
        assert "must be verified" in record.notes.lower()


def test_shipped_life_or_death_row_has_no_max_term() -> None:
    life_rows = [r for r in sections.get_table().sections if r.life_or_death_option]
    assert life_rows, "the shipped table must contain at least one life/death row"
    for record in life_rows:
        assert record.max_term is None


def test_ipc_to_bns_map_covers_the_shipped_ipc_sections() -> None:
    table = sections.get_table()
    ipc_sections = [r.section for r in table.sections if r.act == "IPC"]
    assert sorted(ipc_sections) == sorted(table.ipc_to_bns)
    assert sections.bns_section_for("379") == "303(2)"
    with pytest.raises(sections.SectionNotFound):
        sections.bns_section_for("9999")


def test_theft_is_ipc_only() -> None:
    # docs/schema.md section 5: BNS 303(2) has a repeat-offender nuance, so no BNS theft row.
    table = sections.get_table()
    assert all(record.act == "IPC" for record in table.sections)
    assert not any(record.section == "303(2)" for record in table.sections)

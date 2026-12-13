"""Offence-section law table loader (requirement ADD-06).

``backend/data/sections.json`` is the system of record for maximum punishments
(docs/schema.md section 5). This module reads it, checks every rule in that
section, and answers ``lookup(SectionRef) -> SectionRecord``.

The loader fails loudly on a bad row instead of skipping it: a silently skipped
row would make the calculator wrong without any message. The file path comes
from the module location, never from the environment, so the engine works the
same on every machine.
"""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from pydantic import BaseModel, Field

from app.schemas import Act, SectionRef

SCHEMA_VERSION = 1
SOURCE_URL_PREFIX = "https://www.indiacode.nic.in"
DEFAULT_PATH = Path(__file__).resolve().parents[2] / "data" / "sections.json"


class SectionLoadError(ValueError):
    """The law table is missing, unreadable or breaks a rule in docs/schema.md section 5."""


class SectionNotFound(LookupError):
    """No row in the law table matches the act and section asked for."""

    def __init__(self, ref: SectionRef) -> None:
        super().__init__(f"No law-table row for {ref.act} section {ref.section}")
        self.ref = ref


class MaxTerm(BaseModel):
    """The maximum imprisonment as written in the section, kept as calendar parts."""

    years: int = Field(ge=0)
    months: int = Field(ge=0)
    days: int = Field(ge=0)

    @property
    def is_zero(self) -> bool:
        """True when all three parts are zero (not a real punishment)."""
        return self.years == 0 and self.months == 0 and self.days == 0


class SectionRecord(BaseModel):
    """One row of ``backend/data/sections.json``."""

    act: Act
    section: str
    title: str
    max_term: MaxTerm | None = None
    life_or_death_option: bool
    source_url: str
    verified: bool = False
    verified_by: str | None = None
    verified_on: str | None = None
    notes: str = ""


class SectionTable(BaseModel):
    """The whole law table plus the IPC to BNS map."""

    schema_version: int
    sections: list[SectionRecord]
    ipc_to_bns: dict[str, str]

    def find(self, ref: SectionRef) -> SectionRecord:
        """Return the row for ``ref``; raise SectionNotFound when there is none."""
        for record in self.sections:
            if record.act == ref.act and record.section == ref.section:
                return record
        raise SectionNotFound(ref)

    def bns_section_for(self, ipc_section: str) -> str:
        """Return the BNS number for an IPC section; raise SectionNotFound when unmapped."""
        if ipc_section not in self.ipc_to_bns:
            raise SectionNotFound(SectionRef(act="IPC", section=ipc_section))
        return self.ipc_to_bns[ipc_section]


def _check_row(record: SectionRecord, seen: set[tuple[str, str]]) -> None:
    """Check one row against the rules in docs/schema.md section 5."""
    label = f"{record.act} {record.section}"
    if not record.source_url.strip():
        raise SectionLoadError(f"{label}: source_url is required")
    if not record.source_url.startswith(SOURCE_URL_PREFIX):
        raise SectionLoadError(
            f"{label}: source_url must start with {SOURCE_URL_PREFIX}, got {record.source_url!r}"
        )
    key = (record.act, record.section)
    if key in seen:
        raise SectionLoadError(f"{label}: section listed twice in the law table")
    seen.add(key)
    if record.max_term is None:
        if not record.life_or_death_option:
            raise SectionLoadError(
                f"{label}: max_term is required unless life_or_death_option is true"
            )
    elif record.max_term.is_zero:
        raise SectionLoadError(f"{label}: max_term is all zeros, which is not a punishment")
    if record.verified and (not record.verified_by or not record.verified_on):
        raise SectionLoadError(
            f"{label}: verified is true, so verified_by and verified_on are both required"
        )


def parse_table(payload: object) -> SectionTable:
    """Validate the whole JSON document; raise SectionLoadError on any broken rule."""
    try:
        table = SectionTable.model_validate(payload)
    except ValueError as exc:
        # A missing source_url is reported in the same words as a blank one, so the
        # operator sees the rule from docs/schema.md section 5, not a Pydantic dump.
        if "source_url" in str(exc):
            raise SectionLoadError(
                "a section row is missing source_url; source_url is required"
            ) from exc
        raise SectionLoadError(f"sections.json does not match the expected shape: {exc}") from exc

    if table.schema_version != SCHEMA_VERSION:
        raise SectionLoadError(
            f"schema_version is {table.schema_version}, expected {SCHEMA_VERSION}"
        )
    if not table.sections:
        raise SectionLoadError("sections.json has no sections")

    seen: set[tuple[str, str]] = set()
    for record in table.sections:
        _check_row(record, seen)

    ipc_sections = {record.section for record in table.sections if record.act == "IPC"}
    missing = sorted(ipc_sections - set(table.ipc_to_bns))
    if missing:
        raise SectionLoadError(
            f"ipc_to_bns has no entry for these IPC sections: {', '.join(missing)}"
        )
    return table


def load_table(path: Path | None = None) -> SectionTable:
    """Read and validate the law table at ``path`` (default: backend/data/sections.json)."""
    file_path = path or DEFAULT_PATH
    try:
        raw = file_path.read_text(encoding="utf-8")
    except OSError as exc:
        raise SectionLoadError(f"cannot read law table {file_path}: {exc}") from exc
    try:
        payload = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise SectionLoadError(f"law table {file_path} is not valid JSON: {exc}") from exc
    return parse_table(payload)


@lru_cache(maxsize=1)
def _default_table(path_str: str) -> SectionTable:
    """Load the default table once per process."""
    return load_table(Path(path_str))


def get_table() -> SectionTable:
    """Return the shipped law table (cached)."""
    return _default_table(str(DEFAULT_PATH))


def lookup(ref: SectionRef) -> SectionRecord:
    """Look up one offence section; raise SectionNotFound when it is not in the table."""
    return get_table().find(ref)


def bns_section_for(ipc_section: str) -> str:
    """Return the BNS number for an IPC section; raise SectionNotFound when unmapped."""
    return get_table().bns_section_for(ipc_section)

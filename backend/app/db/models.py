"""SQLModel tables for cases, source_documents and audit_log.

The DDL in docs/schema.md section 2 is the truth. Table names, column names,
CHECK constraints, UNIQUE columns and indexes below mirror it one to one.

Storage conventions (docs/schema.md section 1): dates and timestamps are ISO
text, and booleans are integers 0/1 with NULL for unknown. That is why the 0/1
columns are typed ``int | None`` here: the API layer converts to and from bool.
"""

from __future__ import annotations

import uuid
from datetime import UTC, datetime

from sqlalchemy import CheckConstraint, Column, ForeignKey, Index, Integer, Text, text
from sqlmodel import Field, SQLModel


def new_id() -> str:
    """Return a UUID4 string primary key."""
    return str(uuid.uuid4())


def utc_now_iso() -> str:
    """Return the current UTC time as an ISO 8601 string."""
    return datetime.now(UTC).isoformat(timespec="seconds")


class SourceDocument(SQLModel, table=True):
    """One uploaded source file. Stored once per sha256 (integrity rule)."""

    __tablename__ = "source_documents"
    __table_args__ = (
        CheckConstraint("size_bytes > 0", name="ck_source_documents_size_bytes_positive"),
    )

    id: str = Field(
        default_factory=new_id,
        sa_column=Column(Text, primary_key=True, default=None),
    )
    filename: str = Field(sa_column=Column(Text, nullable=False))
    mime: str = Field(sa_column=Column(Text, nullable=False))
    sha256: str = Field(sa_column=Column(Text, nullable=False, unique=True))
    size_bytes: int = Field(sa_column=Column(Integer, nullable=False))
    extracted_text: str = Field(sa_column=Column(Text, nullable=False))
    extraction_json: str = Field(sa_column=Column(Text, nullable=False))
    ocr_backend: str | None = Field(default=None, sa_column=Column(Text, nullable=True))
    llm_model: str | None = Field(default=None, sa_column=Column(Text, nullable=True))
    created_at: str = Field(default_factory=utc_now_iso, sa_column=Column(Text, nullable=False))


class Case(SQLModel, table=True):
    """A case holds inputs only. EligibilityResult is never stored as truth."""

    __tablename__ = "cases"
    __table_args__ = (
        CheckConstraint("first_time_offender IN (0, 1)", name="ck_cases_first_time_offender_bool"),
        CheckConstraint(
            "delay_by_accused_days >= 0", name="ck_cases_delay_by_accused_days_non_negative"
        ),
        CheckConstraint("other_cases_pending IN (0, 1)", name="ck_cases_other_cases_pending_bool"),
        CheckConstraint("is_demo IN (0, 1)", name="ck_cases_is_demo_bool"),
        CheckConstraint("reviewed IN (0, 1)", name="ck_cases_reviewed_bool"),
        Index("idx_cases_start", "detention_start_date"),
    )

    id: str = Field(default_factory=new_id, sa_column=Column(Text, primary_key=True, default=None))
    case_id: str = Field(sa_column=Column(Text, nullable=False, unique=True))
    accused_alias: str = Field(sa_column=Column(Text, nullable=False))
    court: str | None = Field(default=None, sa_column=Column(Text, nullable=True))
    fir_number: str | None = Field(default=None, sa_column=Column(Text, nullable=True))
    sections_json: str = Field(sa_column=Column(Text, nullable=False))
    detention_start_date: str = Field(sa_column=Column(Text, nullable=False))
    first_time_offender: int | None = Field(default=None, sa_column=Column(Integer, nullable=True))
    delay_by_accused_days: int = Field(
        default=0, sa_column=Column(Integer, nullable=False, server_default=text("0"))
    )
    other_cases_pending: int | None = Field(default=None, sa_column=Column(Integer, nullable=True))
    is_demo: int = Field(
        default=0, sa_column=Column(Integer, nullable=False, server_default=text("0"))
    )
    source_document_id: str | None = Field(
        default=None,
        sa_column=Column(Text, ForeignKey("source_documents.id"), nullable=True),
    )
    reviewed: int = Field(
        default=0, sa_column=Column(Integer, nullable=False, server_default=text("0"))
    )
    created_at: str = Field(default_factory=utc_now_iso, sa_column=Column(Text, nullable=False))
    updated_at: str = Field(default_factory=utc_now_iso, sa_column=Column(Text, nullable=False))


class AuditLog(SQLModel, table=True):
    """Immutable audit snapshot. UPDATE and DELETE are blocked by DB triggers."""

    __tablename__ = "audit_log"
    __table_args__ = (
        CheckConstraint(
            "event IN ('CREATED', 'EDITED', 'CALCULATED', 'APPLICATION_GENERATED', 'REVIEWED')",
            name="ck_audit_log_event",
        ),
        Index("idx_audit_case", "case_ref"),
        {"sqlite_autoincrement": True},
    )

    id: int | None = Field(
        default=None,
        sa_column=Column(Integer, primary_key=True, autoincrement=True),
    )
    case_ref: str = Field(sa_column=Column(Text, nullable=False))
    event: str = Field(sa_column=Column(Text, nullable=False))
    actor: str = Field(
        default="demo-user",
        sa_column=Column(Text, nullable=False, server_default=text("'demo-user'")),
    )
    payload_json: str = Field(sa_column=Column(Text, nullable=False))
    engine_version: str = Field(sa_column=Column(Text, nullable=False))
    as_of_date: str = Field(sa_column=Column(Text, nullable=False))
    created_at: str = Field(default_factory=utc_now_iso, sa_column=Column(Text, nullable=False))

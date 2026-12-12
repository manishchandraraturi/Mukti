"""Engine, session factory and schema creation for the SQLite database.

Only app/config.py reads environment variables (docs/architecture.md section 9),
so the database URL always comes from get_settings(). Tests pass their own URL
to make_engine() so each test gets an isolated file database.
"""

from __future__ import annotations

from collections.abc import Iterator
from pathlib import Path
from typing import Any

from sqlalchemy import Engine, event
from sqlmodel import Session, SQLModel, create_engine

from app.config import get_settings
from app.db import models  # noqa: F401  # import registers the tables on the metadata

# The triggers from docs/schema.md section 2 make audit_log immutable. IF NOT EXISTS
# keeps init_db() safe to call more than once (for example on every app start).
AUDIT_TRIGGER_STATEMENTS: tuple[str, ...] = (
    "CREATE TRIGGER IF NOT EXISTS audit_log_no_update BEFORE UPDATE ON audit_log "
    "BEGIN SELECT RAISE(ABORT, 'audit_log is immutable'); END",
    "CREATE TRIGGER IF NOT EXISTS audit_log_no_delete BEFORE DELETE ON audit_log "
    "BEGIN SELECT RAISE(ABORT, 'audit_log is immutable'); END",
)

_engine: Engine | None = None


def _enable_sqlite_foreign_keys(engine: Engine) -> None:
    """SQLite ignores FOREIGN KEY clauses unless the pragma is on for each connection."""

    @event.listens_for(engine, "connect")
    def _set_pragma(dbapi_connection: Any, _connection_record: Any) -> None:
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()


def make_engine(database_url: str | None = None) -> Engine:
    """Build an Engine for the configured (or given) database URL.

    A file database gets its parent folder created, because the default URL points
    at backend/data/, which is not committed.
    """
    url = database_url or get_settings().database_url
    if url.startswith("sqlite:///"):
        db_path = Path(url.removeprefix("sqlite:///"))
        if db_path.name and db_path.name != ":memory:":
            db_path.parent.mkdir(parents=True, exist_ok=True)
    connect_args = {"check_same_thread": False} if url.startswith("sqlite") else {}
    engine = create_engine(url, connect_args=connect_args)
    if url.startswith("sqlite"):
        _enable_sqlite_foreign_keys(engine)
    return engine


def init_db(engine: Engine) -> None:
    """Create the tables and the audit_log triggers if they do not exist yet."""
    SQLModel.metadata.create_all(engine)
    with engine.begin() as connection:
        for statement in AUDIT_TRIGGER_STATEMENTS:
            connection.exec_driver_sql(statement)


def get_engine() -> Engine:
    """Return the process-wide engine, creating the schema on first use."""
    global _engine
    if _engine is None:
        _engine = make_engine()
        init_db(_engine)
    return _engine


def get_session() -> Iterator[Session]:
    """FastAPI dependency that yields a Session on the configured engine."""
    with Session(get_engine()) as session:
        yield session


def dispose_engine() -> None:
    """Dispose the process-wide engine and forget it (used by tests and shutdown)."""
    global _engine
    if _engine is not None:
        _engine.dispose()
        _engine = None

"""Shared fixtures for the database tests: an isolated SQLite file per test."""

from __future__ import annotations

from collections.abc import Iterator
from pathlib import Path

import pytest
from sqlalchemy import Engine
from sqlmodel import Session

from app.db.session import init_db, make_engine


@pytest.fixture
def engine(tmp_path: Path) -> Iterator[Engine]:
    """Create a temporary database with the real schema and triggers."""
    test_engine = make_engine(f"sqlite:///{(tmp_path / 'test.db').as_posix()}")
    init_db(test_engine)
    yield test_engine
    test_engine.dispose()


@pytest.fixture
def session(engine: Engine) -> Iterator[Session]:
    """Yield a Session on the temporary database."""
    with Session(engine) as db_session:
        yield db_session

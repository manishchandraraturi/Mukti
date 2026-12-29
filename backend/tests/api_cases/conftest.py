"""Fixtures for the P6-a routes tests: app with routers on a temporary SQLite DB."""

from __future__ import annotations

from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import Engine
from sqlmodel import Session

from app.api import routes_cases, routes_meta
from app.api.routes_analyze import limiter
from app.db.seed import load_seed
from app.db.session import get_session, init_db, make_engine
from app.main import create_app

PAST_START = "2025-01-10"


@pytest.fixture(autouse=True)
def _reset_limiter(monkeypatch: pytest.MonkeyPatch) -> None:
    """Reset rate-limit storage and clear the passcode for every test."""
    limiter.reset()
    monkeypatch.delenv("ACCESS_PASSCODE", raising=False)
    monkeypatch.setenv("DEMO_MODE", "true")


@pytest.fixture
def engine(tmp_path: Path) -> Iterator[Engine]:
    """Create a temporary database with schema, triggers and the 12 demo rows."""
    test_engine = make_engine(f"sqlite:///{(tmp_path / 'api_cases.db').as_posix()}")
    init_db(test_engine)
    with Session(test_engine) as session:
        load_seed(session)
    yield test_engine
    test_engine.dispose()


@pytest.fixture
def app(engine: Engine) -> Iterator[FastAPI]:
    """Build the real app, add both routers and override the session dependency."""
    application = create_app()
    application.include_router(routes_cases.router)
    application.include_router(routes_meta.router)

    def _override_session() -> Iterator[Session]:
        with Session(engine) as session:
            yield session

    application.dependency_overrides[get_session] = _override_session
    yield application
    application.dependency_overrides.clear()


@pytest.fixture
def client(app: FastAPI) -> TestClient:
    """Return a TestClient that does not run the app lifespan (no real DB access)."""
    return TestClient(app)


def make_input(case_id: str = "CASE-1001", **overrides: object) -> dict[str, object]:
    """Return a valid fictional CaseInput payload."""
    payload: dict[str, object] = {
        "case_id": case_id,
        "accused_alias": "Accused Z (fictional)",
        "court": "Court of Test (fictional)",
        "fir_number": "FIR 1/2026 (fictional)",
        "sections": [{"act": "IPC", "section": "379"}],
        "detention_start_date": PAST_START,
        "first_time_offender": True,
        "delay_by_accused_days": 0,
        "other_cases_pending": False,
    }
    payload.update(overrides)
    return payload


def assert_error(resp: object, status_code: int, code: str) -> dict[str, object]:
    """Assert HTTP status and the canonical error envelope from docs/api.md section 3."""
    assert resp.status_code == status_code  # type: ignore[attr-defined]
    body = resp.json()  # type: ignore[attr-defined]
    assert set(body.keys()) == {"error"}
    assert set(body["error"].keys()) == {"code", "message", "details"}
    assert body["error"]["code"] == code
    assert isinstance(body["error"]["message"], str) and body["error"]["message"]
    return body["error"]

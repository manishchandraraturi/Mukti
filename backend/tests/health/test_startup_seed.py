"""Tests for idempotent FastAPI startup database initialization and demo seeding."""

from __future__ import annotations

from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, select

from app.db.models import Case
from app.db.session import dispose_engine, make_engine
from app.main import app


def test_startup_seeds_12_demo_cases_idempotently(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    """Entering TestClient(app) twice seeds 12 DEMO- cases once without duplicates."""
    db_file = tmp_path / "startup_seed.db"
    db_url = f"sqlite:///{db_file.as_posix()}"
    monkeypatch.setenv("DATABASE_URL", db_url)
    monkeypatch.setenv("DEMO_MODE", "true")
    dispose_engine()

    try:
        with TestClient(app) as client:
            resp1 = client.get("/api/health")
            assert resp1.status_code == 200
            assert resp1.json()["demo_mode"] is True

        engine = make_engine(db_url)
        try:
            with Session(engine) as session:
                first_rows = list(session.exec(select(Case)).all())
                assert len(first_rows) == 12
                assert all(row.is_demo for row in first_rows)
                assert all(row.case_id.startswith("DEMO-") for row in first_rows)
        finally:
            engine.dispose()

        with TestClient(app) as client:
            resp2 = client.get("/api/health")
            assert resp2.status_code == 200

        engine2 = make_engine(db_url)
        try:
            with Session(engine2) as session:
                second_rows = list(session.exec(select(Case)).all())
                assert len(second_rows) == 12
        finally:
            engine2.dispose()
    finally:
        dispose_engine()

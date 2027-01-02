"""Tests for POST /api/cases case_id validation (P6-e) and untouched routes."""

from __future__ import annotations

import pytest
from conftest import assert_error, make_input
from fastapi.testclient import TestClient
from sqlalchemy import Engine, select
from sqlmodel import Session

from app.db.models import AuditLog

SEEDED_IDS = [f"DEMO-{number:04d}" for number in range(1, 13)]
BAD_IDS = ["BA-900/2026", "A B", "", "x" * 65, "<b>", "a;b"]


def _audit_count(engine: Engine) -> int:
    """Return the total number of audit rows in the database."""
    with Session(engine) as session:
        return len(session.exec(select(AuditLog)).all())


@pytest.mark.parametrize("bad_id", BAD_IDS)
def test_post_invalid_case_id_returns_422_and_writes_nothing(
    client: TestClient,
    engine: Engine,
    bad_id: str,
) -> None:
    """A bad POST case_id returns 422 VALIDATION_ERROR with no case and no audit row."""
    assert _audit_count(engine) == 0
    resp = client.post("/api/cases", json={"input": make_input(bad_id)})
    error = assert_error(resp, 422, "VALIDATION_ERROR")
    assert isinstance(error["details"], dict)
    assert "case_id" in str(error["message"])

    listed = client.get("/api/cases")
    assert listed.status_code == 200
    assert listed.json()["count"] == 12
    assert _audit_count(engine) == 0


def test_post_accepts_valid_case_id_with_dot_underscore_dash(client: TestClient) -> None:
    """POST accepts 'A.b_c-1' and returns 201 with that case_id."""
    resp = client.post("/api/cases", json={"input": make_input("A.b_c-1")})
    assert resp.status_code == 201
    assert resp.json()["case"]["case_id"] == "A.b_c-1"


def test_post_invalid_id_is_rejected_before_duplicate_check(client: TestClient) -> None:
    """A bad id that also looks like an existing case returns 422, not 409."""
    resp = client.post("/api/cases", json={"input": make_input("DEMO-0001/2026")})
    assert_error(resp, 422, "VALIDATION_ERROR")


def test_seeded_ids_still_load_via_list_and_get(client: TestClient) -> None:
    """All 12 seeded ids still load through GET /api/cases and GET /api/cases/{id}."""
    resp = client.get("/api/cases")
    assert resp.status_code == 200
    ids = sorted(item["case"]["case_id"] for item in resp.json()["items"])
    assert ids == SEEDED_IDS
    for case_id in SEEDED_IDS:
        single = client.get(f"/api/cases/{case_id}")
        assert single.status_code == 200
        assert single.json()["case"]["case_id"] == case_id


def test_patch_behaviour_is_unchanged(client: TestClient) -> None:
    """PATCH still edits fields and still rejects a changed case_id with 422."""
    created = client.post("/api/cases", json={"input": make_input("CASE-RAW-1")})
    assert created.status_code == 201

    patched = client.patch("/api/cases/CASE-RAW-1", json={"delay_by_accused_days": 7})
    assert patched.status_code == 200
    assert patched.json()["case"]["delay_by_accused_days"] == 7

    changed = client.patch("/api/cases/CASE-RAW-1", json={"case_id": "BA-900/2026"})
    error = assert_error(changed, 422, "VALIDATION_ERROR")
    assert error["message"] == "case_id cannot be changed."


def test_calculate_still_accepts_slashed_case_id(client: TestClient) -> None:
    """POST /api/calculate still accepts an extracted case number like 'BA-900/2026'."""
    resp = client.post("/api/calculate", json=make_input("BA-900/2026"))
    assert resp.status_code == 200
    body = resp.json()
    assert body["engine_version"] == "mukti-rules-1.0.0"
    assert body["status"] in {
        "OVERDUE",
        "DUE_SOON",
        "NOT_YET",
        "NEEDS_REVIEW",
        "NOT_ELIGIBLE",
    }

"""Tests for POST and PATCH /api/cases and the never-stored-result rule (P6-a)."""

from __future__ import annotations

from datetime import timedelta

import pytest
from conftest import assert_error, make_input
from fastapi.testclient import TestClient

from app.engine import term_math


def _audit_events(client: TestClient, case_id: str) -> list[str]:
    resp = client.get(f"/api/cases/{case_id}/audit")
    assert resp.status_code == 200
    return [item["event"] for item in resp.json()["items"]]


def test_create_201_and_two_audit_rows(client: TestClient) -> None:
    """POST creates a non-demo case with 201 and writes CREATED then CALCULATED."""
    resp = client.post(
        "/api/cases",
        json={"input": make_input("CASE-1001"), "source_document_id": None},
    )
    assert resp.status_code == 201
    body = resp.json()
    assert body["case"]["case_id"] == "CASE-1001"
    assert body["case"]["is_demo"] is False
    assert body["case"]["reviewed"] is False
    assert body["result"]["status"] in {
        "OVERDUE",
        "DUE_SOON",
        "NOT_YET",
        "NEEDS_REVIEW",
        "NOT_ELIGIBLE",
    }

    audit = client.get("/api/cases/CASE-1001/audit").json()["items"]
    assert [item["event"] for item in audit] == ["CALCULATED", "CREATED"]
    assert all(item["actor"] == "demo-user" for item in audit)
    assert all(item["engine_version"] == "mukti-rules-1.0.0" for item in audit)
    assert all(item["as_of_date"] == body["result"]["as_of_date"] for item in audit)
    assert audit[0]["payload"]["input"]["case_id"] == "CASE-1001"
    assert audit[0]["payload"]["result"]["status"] == body["result"]["status"]


def test_duplicate_case_id_returns_409_case_exists(client: TestClient) -> None:
    """POST with an existing case_id returns 409 CASE_EXISTS in the error envelope."""
    first = client.post("/api/cases", json={"input": make_input("CASE-DUP-1")})
    assert first.status_code == 201
    second = client.post("/api/cases", json={"input": make_input("CASE-DUP-1")})
    error = assert_error(second, 409, "CASE_EXISTS")
    assert error["details"] == {}


def test_future_start_date_returns_422_future_start_date(client: TestClient) -> None:
    """POST and PATCH with a future detention_start_date return 422 FUTURE_START_DATE."""
    future = (term_math.today_in_kolkata() + timedelta(days=1)).isoformat()
    post_resp = client.post(
        "/api/cases",
        json={"input": make_input("CASE-FUT-1", detention_start_date=future)},
    )
    assert_error(post_resp, 422, "FUTURE_START_DATE")

    assert client.post("/api/cases", json={"input": make_input("CASE-FUT-2")}).status_code == 201
    patch_resp = client.patch("/api/cases/CASE-FUT-2", json={"detention_start_date": future})
    assert_error(patch_resp, 422, "FUTURE_START_DATE")


def test_empty_sections_returns_422_validation_error(client: TestClient) -> None:
    """POST with an empty sections list returns 422 VALIDATION_ERROR."""
    resp = client.post("/api/cases", json={"input": make_input("CASE-EMPTY", sections=[])})
    assert_error(resp, 422, "VALIDATION_ERROR")


def test_patch_changes_inputs_recomputes_and_audits(client: TestClient) -> None:
    """PATCH merges inputs, recalculates days_overdue and writes EDITED and CALCULATED."""
    created = client.post("/api/cases", json={"input": make_input("CASE-PATCH-1")})
    assert created.status_code == 201
    before = created.json()
    days_before = before["result"]["days_overdue"]
    assert days_before is not None

    patched = client.patch("/api/cases/CASE-PATCH-1", json={"delay_by_accused_days": 30})
    assert patched.status_code == 200
    after = patched.json()
    assert after["case"]["delay_by_accused_days"] == 30
    assert after["result"]["days_overdue"] == days_before - 30
    assert after["case"]["case_id"] == "CASE-PATCH-1"
    assert _audit_events(client, "CASE-PATCH-1") == [
        "CALCULATED",
        "EDITED",
        "CALCULATED",
        "CREATED",
    ]


def test_patch_reviewed_true_writes_reviewed_once(client: TestClient) -> None:
    """PATCH reviewed=true stores reviewer state and writes REVIEWED only on false->true."""
    assert client.post("/api/cases", json={"input": make_input("CASE-REV-1")}).status_code == 201
    first = client.patch("/api/cases/CASE-REV-1", json={"reviewed": True})
    assert first.status_code == 200
    assert first.json()["case"]["reviewed"] is True
    assert _audit_events(client, "CASE-REV-1") == [
        "REVIEWED",
        "CALCULATED",
        "EDITED",
        "CALCULATED",
        "CREATED",
    ]

    second = client.patch("/api/cases/CASE-REV-1", json={"reviewed": True})
    assert second.status_code == 200
    assert _audit_events(client, "CASE-REV-1").count("REVIEWED") == 1


def test_patch_missing_case_404_and_invalid_patch_422(client: TestClient) -> None:
    """PATCH on a missing case returns 404; an invalid merged input returns 422."""
    missing = client.patch("/api/cases/NOPE-9999", json={"delay_by_accused_days": 1})
    assert_error(missing, 404, "NOT_FOUND")

    assert client.post("/api/cases", json={"input": make_input("CASE-BAD-1")}).status_code == 201
    invalid = client.patch("/api/cases/CASE-BAD-1", json={"sections": []})
    assert_error(invalid, 422, "VALIDATION_ERROR")

    negative = client.patch("/api/cases/CASE-BAD-1", json={"delay_by_accused_days": -1})
    assert_error(negative, 422, "VALIDATION_ERROR")


def test_result_not_stored_changing_today_changes_days_overdue(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Moving today 10 days changes days_overdue with no database write."""
    first = client.get("/api/cases/DEMO-0001")
    assert first.status_code == 200
    before = first.json()
    days_before = before["result"]["days_overdue"]
    assert days_before is not None
    updated_at_before = before["case"]["updated_at"]

    real_today = term_math.today_in_kolkata()
    monkeypatch.setattr(term_math, "today_in_kolkata", lambda: real_today + timedelta(days=10))

    second = client.get("/api/cases/DEMO-0001")
    assert second.status_code == 200
    after = second.json()
    assert after["result"]["days_overdue"] == days_before + 10
    assert after["result"]["as_of_date"] == (real_today + timedelta(days=10)).isoformat()
    assert after["case"]["updated_at"] == updated_at_before
    assert after["case"]["created_at"] == before["case"]["created_at"]
    assert _audit_events(client, "DEMO-0001") == []

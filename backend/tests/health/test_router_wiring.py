"""Integration tests verifying cases and meta router wiring in app.main."""

from __future__ import annotations

from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.api.routes_analyze import limiter
from app.db.session import dispose_engine
from app.main import app


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> Iterator[TestClient]:
    """Provide a TestClient with an isolated temporary SQLite DB and demo seed."""
    limiter.reset()
    db_file = tmp_path / "test_router_wiring.db"
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{db_file.as_posix()}")
    monkeypatch.setenv("DEMO_MODE", "true")
    monkeypatch.delenv("ACCESS_PASSCODE", raising=False)
    dispose_engine()
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        dispose_engine()


def test_stats_endpoint_shape_and_sum(client: TestClient) -> None:
    """GET /api/stats returns exact keys and total equals sum of status counts."""
    resp = client.get("/api/stats")
    assert resp.status_code == 200
    body = resp.json()
    expected_keys = {
        "total",
        "overdue",
        "due_soon",
        "needs_review",
        "not_yet",
        "not_eligible",
        "as_of_date",
    }
    assert set(body.keys()) == expected_keys
    assert body["total"] == (
        body["overdue"]
        + body["due_soon"]
        + body["needs_review"]
        + body["not_yet"]
        + body["not_eligible"]
    )


def test_cases_list_shape_sort_and_status_filter(client: TestClient) -> None:
    """GET /api/cases returns items sorted by days_overdue desc, None last, then case_id."""
    resp = client.get("/api/cases")
    assert resp.status_code == 200
    body = resp.json()
    assert "items" in body and "count" in body
    items = body["items"]
    assert body["count"] == len(items)
    assert len(items) == 12
    for item in items:
        assert "case" in item and "result" in item

    expected_order = sorted(
        items,
        key=lambda item: (
            item["result"]["days_overdue"] is None,
            -(item["result"]["days_overdue"] or 0),
            item["case"]["case_id"],
        ),
    )
    assert [i["case"]["case_id"] for i in items] == [
        i["case"]["case_id"] for i in expected_order
    ]

    overdue_resp = client.get("/api/cases?status=OVERDUE")
    assert overdue_resp.status_code == 200
    overdue_items = overdue_resp.json()["items"]
    assert all(item["result"]["status"] == "OVERDUE" for item in overdue_items)


def test_cases_negative_validation_and_not_found(client: TestClient) -> None:
    """Invalid status filter returns 422 VALIDATION_ERROR; missing case returns 404 NOT_FOUND."""
    bad_status = client.get("/api/cases?status=BANANA")
    assert bad_status.status_code == 422
    assert bad_status.json()["error"]["code"] == "VALIDATION_ERROR"

    missing = client.get("/api/cases/DOES-NOT-EXIST")
    assert missing.status_code == 404
    assert missing.json()["error"]["code"] == "NOT_FOUND"


def test_passcode_auth_and_openapi_schema(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """ACCESS_PASSCODE protects /api/cases while /api/health stays open; OpenAPI lists routes."""
    monkeypatch.setenv("ACCESS_PASSCODE", "wire-secret")

    no_hdr = client.get("/api/cases")
    assert no_hdr.status_code == 401
    assert no_hdr.json()["error"]["code"] == "UNAUTHORIZED"

    wrong_hdr = client.get("/api/cases", headers={"X-Access-Passcode": "wrong"})
    assert wrong_hdr.status_code == 401
    assert wrong_hdr.json()["error"]["code"] == "UNAUTHORIZED"

    ok_hdr = client.get("/api/cases", headers={"X-Access-Passcode": "wire-secret"})
    assert ok_hdr.status_code == 200

    health_no_hdr = client.get("/api/health")
    assert health_no_hdr.status_code == 200

    monkeypatch.delenv("ACCESS_PASSCODE", raising=False)
    openapi_resp = client.get("/openapi.json")
    assert openapi_resp.status_code == 200
    paths = openapi_resp.json()["paths"]
    assert "/api/cases" in paths
    assert "/api/stats" in paths

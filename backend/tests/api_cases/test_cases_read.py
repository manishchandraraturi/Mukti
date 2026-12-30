"""Tests for GET /api/cases, GET /api/cases/{case_id}, audit and DELETE (P6-a)."""

from __future__ import annotations

from conftest import assert_error, make_input
from fastapi.testclient import TestClient


def test_list_returns_seeded_cases_with_results(client: TestClient) -> None:
    """GET /api/cases returns all 12 seeded cases with computed results, sorted."""
    resp = client.get("/api/cases")
    assert resp.status_code == 200
    body = resp.json()
    assert body["count"] == 12
    assert len(body["items"]) == 12
    for item in body["items"]:
        assert set(item.keys()) == {"case", "result"}
        assert item["case"]["is_demo"] is True
        assert item["result"]["engine_version"] == "mukti-rules-1.0.0"
        assert item["result"]["as_of_date"]
    days = [item["result"]["days_overdue"] for item in body["items"]]
    non_none = [d for d in days if d is not None]
    assert non_none == sorted(non_none, reverse=True)
    assert days == non_none + [None] * (len(days) - len(non_none))


def test_list_status_filter_and_bad_status(client: TestClient) -> None:
    """status keeps matching rows; an unknown status returns 422 VALIDATION_ERROR."""
    resp = client.get("/api/cases", params={"status": "OVERDUE"})
    assert resp.status_code == 200
    body = resp.json()
    assert body["count"] == len(body["items"]) > 0
    assert all(item["result"]["status"] == "OVERDUE" for item in body["items"])

    bad = client.get("/api/cases", params={"status": "LATE"})
    assert_error(bad, 422, "VALIDATION_ERROR")

    bad_sort = client.get("/api/cases", params={"sort": "case_id"})
    assert_error(bad_sort, 422, "VALIDATION_ERROR")


def test_list_sort_asc_puts_highest_last(client: TestClient) -> None:
    """sort=days_overdue_asc returns lowest days_overdue first with None last."""
    resp = client.get("/api/cases", params={"sort": "days_overdue_asc"})
    assert resp.status_code == 200
    days = [item["result"]["days_overdue"] for item in resp.json()["items"]]
    non_none = [d for d in days if d is not None]
    assert non_none == sorted(non_none)
    assert days == non_none + [None] * (len(days) - len(non_none))


def test_list_search_case_id_alias_section(client: TestClient) -> None:
    """q matches case_id, accused_alias or section number, case-insensitive."""
    by_case = client.get("/api/cases", params={"q": "demo-0002"})
    assert by_case.status_code == 200
    items = by_case.json()["items"]
    assert [item["case"]["case_id"] for item in items] == ["DEMO-0002"]

    by_section = client.get("/api/cases", params={"q": "379"})
    assert by_section.status_code == 200
    section_items = by_section.json()["items"]
    assert section_items
    assert all(
        any(sec["section"] == "379" for sec in item["case"]["sections"]) for item in section_items
    )

    by_alias = client.get("/api/cases", params={"q": "ACCUSED A"})
    assert by_alias.status_code == 200
    alias_items = by_alias.json()["items"]
    assert alias_items
    assert all("accused a" in item["case"]["accused_alias"].lower() for item in alias_items)


def test_get_case_200_and_404(client: TestClient) -> None:
    """GET one case returns CaseView; an unknown case returns 404 NOT_FOUND."""
    ok = client.get("/api/cases/DEMO-0001")
    assert ok.status_code == 200
    body = ok.json()
    assert body["case"]["case_id"] == "DEMO-0001"
    assert body["result"]["engine_version"] == "mukti-rules-1.0.0"

    missing = client.get("/api/cases/NOPE-9999")
    assert_error(missing, 404, "NOT_FOUND")


def test_audit_newest_first_and_unknown_case_404(client: TestClient) -> None:
    """Audit lists newest first with parsed payload; unknown case returns 404."""
    created = client.post("/api/cases", json={"input": make_input("CASE-AUD-1")})
    assert created.status_code == 201
    client.patch("/api/cases/CASE-AUD-1", json={"delay_by_accused_days": 5})

    resp = client.get("/api/cases/CASE-AUD-1/audit")
    assert resp.status_code == 200
    items = resp.json()["items"]
    assert [item["event"] for item in items] == ["CALCULATED", "EDITED", "CALCULATED", "CREATED"]
    assert [item["id"] for item in items] == sorted((item["id"] for item in items), reverse=True)
    for item in items:
        assert set(item.keys()) == {
            "id",
            "event",
            "actor",
            "engine_version",
            "as_of_date",
            "created_at",
            "payload",
        }
        assert item["actor"] == "demo-user"
        assert isinstance(item["payload"], dict)
        assert set(item["payload"].keys()) == {"input", "result"}

    missing = client.get("/api/cases/NOPE-9999/audit")
    assert_error(missing, 404, "NOT_FOUND")


def test_delete_demo_204_then_404(client: TestClient) -> None:
    """DELETE removes a demo case and returns 204 with no body."""
    resp = client.delete("/api/cases/DEMO-0003")
    assert resp.status_code == 204
    assert resp.content == b""
    assert_error(client.get("/api/cases/DEMO-0003"), 404, "NOT_FOUND")


def test_delete_non_demo_403_and_missing_404(client: TestClient) -> None:
    """DELETE refuses a non-demo case with 403 NOT_DEMO_CASE; missing is 404."""
    created = client.post("/api/cases", json={"input": make_input("CASE-KEEP-1")})
    assert created.status_code == 201
    assert created.json()["case"]["is_demo"] is False

    forbidden = client.delete("/api/cases/CASE-KEEP-1")
    assert_error(forbidden, 403, "NOT_DEMO_CASE")

    missing = client.delete("/api/cases/NOPE-9999")
    assert_error(missing, 404, "NOT_FOUND")

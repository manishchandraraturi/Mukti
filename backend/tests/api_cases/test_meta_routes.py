"""Tests for GET /api/stats, GET /api/sections and GET /api/evaluation (P6-a)."""

from __future__ import annotations

import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.api import routes_meta
from app.engine import term_math


def test_stats_counts_add_up_to_total_and_use_today(client: TestClient) -> None:
    """GET /api/stats counts equal total and as_of_date is today in Asia/Kolkata."""
    resp = client.get("/api/stats")
    assert resp.status_code == 200
    body = resp.json()
    assert set(body.keys()) == {
        "total",
        "overdue",
        "due_soon",
        "needs_review",
        "not_yet",
        "not_eligible",
        "as_of_date",
    }
    assert body["total"] == 12
    counts = (
        body["overdue"]
        + body["due_soon"]
        + body["needs_review"]
        + body["not_yet"]
        + body["not_eligible"]
    )
    assert counts == body["total"]
    assert body["as_of_date"] == term_math.today_in_kolkata().isoformat()


def test_sections_shape_labels_search_and_act_filter(client: TestClient) -> None:
    """GET /api/sections returns the documented fields and supports query and act."""
    resp = client.get("/api/sections")
    assert resp.status_code == 200
    items = resp.json()
    assert len(items) == 15
    for item in items:
        assert set(item.keys()) == {
            "act",
            "section",
            "title",
            "max_term_label",
            "life_or_death_option",
            "verified",
            "source_url",
        }
        assert isinstance(item["source_url"], str)
        assert item["source_url"].startswith("https://")
    by_ref = {(item["act"], item["section"]): item for item in items}
    assert by_ref[("IPC", "379")]["max_term_label"] == "3 years"
    assert by_ref[("IPC", "379")]["life_or_death_option"] is False
    assert by_ref[("IPC", "341")]["max_term_label"] == "1 month"
    assert by_ref[("IPC", "302")]["max_term_label"] == "Life or death"
    assert by_ref[("IPC", "302")]["life_or_death_option"] is True
    assert all(item["verified"] is False for item in items)

    search = client.get("/api/sections", params={"query": "theft"})
    assert search.status_code == 200
    found = search.json()
    assert any(item["section"] == "379" for item in found)
    assert all(
        "theft" in item["title"].lower()
        or "theft" in item["section"].lower()
        or "theft" in item["act"].lower()
        for item in found
    )

    ipc_only = client.get("/api/sections", params={"act": "IPC"})
    assert ipc_only.status_code == 200
    assert len(ipc_only.json()) == 15
    assert all(item["act"] == "IPC" for item in ipc_only.json())

    bns_only = client.get("/api/sections", params={"act": "BNS"})
    assert bns_only.status_code == 200
    assert bns_only.json() == []


def test_evaluation_available_false_when_file_missing(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    """GET /api/evaluation returns {"available": false} when results.json is absent."""
    monkeypatch.setattr(routes_meta, "EVALUATION_RESULTS_PATH", tmp_path / "missing.json")
    resp = client.get("/api/evaluation")
    assert resp.status_code == 200
    assert resp.json() == {"available": False}


def test_evaluation_returns_file_contents(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    """GET /api/evaluation returns the parsed evaluation/results.json contents."""
    results_file = tmp_path / "results.json"
    payload = {"generated_at": "2026-12-29T00:00:00Z", "corpus_size": 30}
    results_file.write_text(json.dumps(payload), encoding="utf-8")
    monkeypatch.setattr(routes_meta, "EVALUATION_RESULTS_PATH", results_file)
    resp = client.get("/api/evaluation")
    assert resp.status_code == 200
    assert resp.json() == payload

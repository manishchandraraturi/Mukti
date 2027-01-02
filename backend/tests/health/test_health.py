"""Tests for GET /api/health, security headers, and error envelopes."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch, tmp_path: pytest.TempPathFactory) -> TestClient:
    """Provide a TestClient with an isolated temporary SQLite database."""
    db_file = tmp_path / "test_health.db"
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{db_file.as_posix()}")
    monkeypatch.delenv("ACCESS_PASSCODE", raising=False)
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("GEMINI_MODEL", raising=False)
    monkeypatch.setenv("AI_EXTRACTION_ENABLED", "true")
    monkeypatch.setenv("OCR_BACKEND", "off")
    monkeypatch.setenv("DEMO_MODE", "true")
    return TestClient(app)


def test_health_without_gemini_key(client: TestClient) -> None:
    """AI status is not_configured when GEMINI_API_KEY is unset or empty."""
    response = client.get("/api/health")
    assert response.status_code == 200
    body = response.json()
    assert body["engine"] == {"status": "ok", "version": "mukti-rules-1.0.0"}
    assert body["ai"] == {"status": "not_configured", "model": None}
    assert body["db"] == {"status": "ok"}
    assert body["demo_mode"] is True


def test_health_with_gemini_key_but_missing_model(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """AI status is not_configured when GEMINI_API_KEY is set without GEMINI_MODEL."""
    monkeypatch.setenv("GEMINI_API_KEY", "test-dummy-key-value")
    monkeypatch.delenv("GEMINI_MODEL", raising=False)

    response = client.get("/api/health")
    assert response.status_code == 200
    body = response.json()
    assert body["ai"] == {"status": "not_configured", "model": None}


def test_health_with_gemini_key(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    """AI status is ok and reports configured model when both key and model are set."""
    monkeypatch.setenv("GEMINI_API_KEY", "test-dummy-key-value")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-2.5-flash")

    response = client.get("/api/health")
    assert response.status_code == 200
    body = response.json()
    assert body["ai"] == {"status": "ok", "model": "gemini-2.5-flash"}


def test_health_when_ai_disabled(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    """AI status is disabled when AI_EXTRACTION_ENABLED=false even if key is set."""
    monkeypatch.setenv("GEMINI_API_KEY", "test-dummy-key-value")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-2.5-flash")
    monkeypatch.setenv("AI_EXTRACTION_ENABLED", "false")

    response = client.get("/api/health")
    assert response.status_code == 200
    body = response.json()
    assert body["ai"] == {"status": "disabled", "model": None}


def test_health_ocr_off_and_unconfigured_gemini(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """OCR reports not_configured when OCR_BACKEND=off or gemini has no key."""
    monkeypatch.setenv("OCR_BACKEND", "off")
    resp_off = client.get("/api/health")
    assert resp_off.status_code == 200
    assert resp_off.json()["ocr"] == {"status": "not_configured", "backend": None}

    monkeypatch.setenv("OCR_BACKEND", "gemini")
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    resp_gemini_no_key = client.get("/api/health")
    assert resp_gemini_no_key.status_code == 200
    assert resp_gemini_no_key.json()["ocr"] == {"status": "not_configured", "backend": None}


def test_security_headers_and_passcode_exemption(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Security headers are present and /api/health is exempt from ACCESS_PASSCODE."""
    monkeypatch.setenv("ACCESS_PASSCODE", "secret-passcode")

    health_resp = client.get("/api/health")
    assert health_resp.status_code == 200
    assert health_resp.headers["X-Content-Type-Options"] == "nosniff"
    assert health_resp.headers["Referrer-Policy"] == "no-referrer"
    assert "default-src 'self'" in health_resp.headers["Content-Security-Policy"]
    assert health_resp.headers["Cache-Control"] == "no-store"

    protected_resp = client.get("/api/nonexistent")
    assert protected_resp.status_code == 401
    assert protected_resp.json()["error"]["code"] == "UNAUTHORIZED"

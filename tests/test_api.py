import sqlite3
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from backend.app import app, reset_rate_limiter


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> TestClient:
    reset_rate_limiter()
    db_file = tmp_path / "test_messages.db"
    monkeypatch.setenv("CONTACT_DB_PATH", str(db_file))
    with TestClient(app) as c:
        yield c


def test_health_endpoint(client: TestClient) -> None:
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}
    assert res.headers.get("x-content-type-options") == "nosniff"
    assert res.headers.get("x-frame-options") == "DENY"
    assert res.headers.get("referrer-policy") == "strict-origin-when-cross-origin"


def test_submit_valid_contact(client: TestClient, tmp_path: Path) -> None:
    payload = {
        "name": "Aarav Sharma",
        "email": "aarav@example.com",
        "message": "Hi Gourav, I liked your DuckDB forensic project.",
    }
    res = client.post("/api/contact", json=payload)
    assert res.status_code == 201
    data = res.json()
    assert data["status"] == "saved"
    assert isinstance(data["id"], int)

    db_file = tmp_path / "test_messages.db"
    with sqlite3.connect(db_file) as conn:
        rows = conn.execute("SELECT name, email, message FROM contacts").fetchall()
    assert len(rows) == 1
    assert rows[0] == (payload["name"], payload["email"], payload["message"])


def test_reject_invalid_email(client: TestClient) -> None:
    res = client.post(
        "/api/contact",
        json={"name": "Test User", "email": "not-an-email", "message": "Hello there, testing validation."},
    )
    assert res.status_code == 422


def test_reject_spam_message(client: TestClient, tmp_path: Path) -> None:
    res = client.post(
        "/api/contact",
        json={
            "name": "Spam Bot",
            "email": "bot@spam.example",
            "message": "Click here to claim free bitcoin now!",
        },
    )
    assert res.status_code == 400

    db_file = tmp_path / "test_messages.db"
    with sqlite3.connect(db_file) as conn:
        rows = conn.execute("SELECT id FROM contacts").fetchall()
    assert len(rows) == 0


def test_reject_multi_url_spam(client: TestClient) -> None:
    res = client.post(
        "/api/contact",
        json={
            "name": "Link Bot",
            "email": "bot@links.example",
            "message": "Check https://a.example https://b.example https://c.example right now!",
        },
    )
    assert res.status_code == 400


def test_reject_honeypot_bot(client: TestClient, tmp_path: Path) -> None:
    res = client.post(
        "/api/contact",
        json={
            "name": "Auto Bot",
            "email": "bot@auto.example",
            "message": "Completely normal looking message text here.",
            "website": "https://spam-site.example",
        },
    )
    assert res.status_code == 400
    db_file = tmp_path / "test_messages.db"
    with sqlite3.connect(db_file) as conn:
        rows = conn.execute("SELECT id FROM contacts").fetchall()
    assert len(rows) == 0


def test_reject_oversized_payload(client: TestClient) -> None:
    res = client.post(
        "/api/contact",
        json={
            "name": "Big Payload",
            "email": "big@example.com",
            "message": "A" * 20000,
        },
    )
    assert res.status_code == 413


def test_rate_limit_blocks_flood(client: TestClient) -> None:
    payload = {
        "name": "Flood Tester",
        "email": "flood@example.com",
        "message": "Testing rate limit enforcement on contact form.",
    }
    for _ in range(5):
        res = client.post("/api/contact", json=payload)
        assert res.status_code == 201
    blocked = client.post("/api/contact", json=payload)
    assert blocked.status_code == 429
    assert "retry-after" in blocked.headers

from unittest.mock import patch
from fastapi.testclient import TestClient

from app.database.base import Base
from app.main import app


client = TestClient(app)


def test_health_endpoint_with_connected_db():
    with patch("app.api.health.check_database_connectivity", return_value=(True, None)):
        response = client.get("/api/v1/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["phase"] == 1
    assert payload["database"] == "connected"


def test_health_endpoint_with_unavailable_db():
    with patch(
        "app.api.health.check_database_connectivity",
        return_value=(False, "OperationalError"),
    ):
        response = client.get("/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "degraded"
    assert payload["database"] == "unavailable"
    assert payload["database_error"] == "OperationalError"


def test_spec_metadata_endpoint():
    response = client.get("/api/v1/meta/spec")
    assert response.status_code == 200
    payload = response.json()
    assert payload["phase"] == 1
    assert payload["audio_defaults"]["sample_rate_hz"] == 48000
    assert "READY" in payload["device_statuses"]
    assert "START_USER_AUTHORIZED_SESSION" in payload["remote_command_actions"]


def test_database_metadata_tables():
    expected = {
        "users",
        "devices",
        "pairing_sessions",
        "recording_sessions",
        "schedules",
        "upload_jobs",
        "audit_events",
        "client_builds",
    }
    assert expected.issubset(set(Base.metadata.tables.keys()))

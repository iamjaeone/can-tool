import pytest
from fastapi.testclient import TestClient

from main import app


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def test_dsc_request_returns_success(client):
    resp = client.post("/api/uds/request", json={
        "service": "DiagnosticSessionControl",
        "params": {"session_type": 3},
    })

    assert resp.status_code == 200
    assert resp.json()["success"] is True


def test_unsupported_service_returns_400(client):
    resp = client.post("/api/uds/request", json={
        "service": "UnknownService",
        "params": {},
    })

    assert resp.status_code == 400


def test_timeout_returns_timeout_result(client):
    # Use a non-standard request_id MockECU doesn't listen to
    resp = client.post("/api/uds/request", json={
        "service": "DiagnosticSessionControl",
        "params": {"session_type": 1},
        "request_id": 0x7FE,
        "response_id": 0x7E9,
        "timeout": 0.3,
    })

    assert resp.status_code == 200
    data = resp.json()
    assert data["success"] is False
    assert data["error"] == "timeout"

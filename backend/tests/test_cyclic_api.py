import pytest
from fastapi.testclient import TestClient

from main import app


def test_get_cyclic_returns_200():
    with TestClient(app) as client:
        response = client.get("/api/can/cyclic")

    assert response.status_code == 200


def test_get_cyclic_returns_empty_list_initially():
    with TestClient(app) as client:
        response = client.get("/api/can/cyclic")

    assert response.json() == []


def test_get_cyclic_reflects_added_message():
    with TestClient(app) as client:
        with client.websocket_connect("/ws/can") as ws:
            ws.send_text('{"action": "cyclic_add", "id": 256, "data": [18, 52], "period_ms": 100}')

        response = client.get("/api/can/cyclic")

    data = response.json()
    assert len(data) == 1
    assert data[0]["id"] == 256
    assert data[0]["data"] == [18, 52]
    assert data[0]["period_ms"] == 100
    assert data[0]["running"] is False


def test_get_cyclic_reflects_running_status():
    with TestClient(app) as client:
        with client.websocket_connect("/ws/can") as ws:
            ws.send_text('{"action": "cyclic_add", "id": 512, "data": [1], "period_ms": 50}')
            ws.send_text('{"action": "cyclic_start", "id": 512}')

        response = client.get("/api/can/cyclic")

    data = response.json()
    running_entries = [e for e in data if e["id"] == 512]
    assert len(running_entries) == 1
    assert running_entries[0]["running"] is True

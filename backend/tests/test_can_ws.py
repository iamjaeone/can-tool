import pytest
from fastapi.testclient import TestClient

from main import app


def test_websocket_connects_successfully():
    with TestClient(app) as client:
        with client.websocket_connect("/ws/can") as ws:
            assert ws is not None


def test_record_start_returns_recording_status():
    with TestClient(app) as client:
        response = client.post("/api/can/record/start")

    assert response.json() == {"status": "recording"}


def test_record_stop_returns_csv_content_type():
    with TestClient(app) as client:
        client.post("/api/can/record/start")
        response = client.post("/api/can/record/stop")

    assert "text/csv" in response.headers["content-type"]

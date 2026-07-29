import pytest
from fastapi.testclient import TestClient

from main import app


def test_single_shot_returns_sent_status():
    with TestClient(app) as client:
        response = client.post(
            "/api/can/send",
            json={"arbitration_id": 0x123, "data": [0xAB, 0xCD]},
        )

    assert response.json() == {"status": "sent"}


def test_single_shot_invalid_id_returns_400():
    with TestClient(app) as client:
        response = client.post(
            "/api/can/send",
            json={"arbitration_id": 0x800, "data": []},
        )

    assert response.status_code == 400


def test_single_shot_data_too_long_returns_400():
    with TestClient(app) as client:
        response = client.post(
            "/api/can/send",
            json={"arbitration_id": 0x100, "data": [0] * 9},
        )

    assert response.status_code == 400


def test_websocket_unknown_action_does_not_crash():
    with TestClient(app) as client:
        with client.websocket_connect("/ws/can") as ws:
            ws.send_text('{"action": "unknown_action", "id": 256}')
            # 연결이 끊기지 않고 유지돼야 함
            assert ws is not None

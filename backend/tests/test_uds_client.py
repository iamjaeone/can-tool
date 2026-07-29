import threading

import pytest
from udsoncan.connections import QueueConnection

from uds.client import SUPPORTED_SERVICES, UDSResponse, _send_with_connection


def _run_mock_ecu(conn: QueueConnection, service_responses: dict) -> None:
    try:
        req = conn.touserqueue.get(timeout=2.0)
        service_id = req[0]
        response = service_responses.get(service_id)
        if response:
            conn.fromuserqueue.put(response)
    except Exception:
        pass


@pytest.fixture
def queue_conn():
    return QueueConnection()


def test_dsc_returns_positive_response(queue_conn):
    t = threading.Thread(
        target=_run_mock_ecu,
        args=(queue_conn, {0x10: bytes([0x50, 0x03, 0x00, 0x19, 0x01, 0xF4])}),
    )
    t.start()
    result = _send_with_connection(queue_conn, "DiagnosticSessionControl", {"session_type": 3})
    t.join()

    assert result.success is True


def test_ecu_reset_returns_positive_response(queue_conn):
    t = threading.Thread(
        target=_run_mock_ecu,
        args=(queue_conn, {0x11: bytes([0x51, 0x01])}),
    )
    t.start()
    result = _send_with_connection(queue_conn, "ECUReset", {"reset_type": 1})
    t.join()

    assert result.success is True


def test_rdbi_returns_positive_response(queue_conn):
    t = threading.Thread(
        target=_run_mock_ecu,
        args=(queue_conn, {0x22: bytes([0x62, 0xF1, 0x90, 0xDE, 0xAD, 0xBE, 0xEF])}),
    )
    t.start()
    result = _send_with_connection(queue_conn, "ReadDataByIdentifier", {"did": 0xF190})
    t.join()

    assert result.success is True


def test_routine_control_returns_positive_response(queue_conn):
    t = threading.Thread(
        target=_run_mock_ecu,
        args=(queue_conn, {0x31: bytes([0x71, 0x01, 0x12, 0x34])}),
    )
    t.start()
    result = _send_with_connection(queue_conn, "RoutineControl", {"subfunction": 1, "routine_id": 0x1234})
    t.join()

    assert result.success is True


def test_negative_response_returns_nrc_info(queue_conn):
    # NRC 0x7F 0x10 0x22 = conditionsNotCorrect for DSC
    t = threading.Thread(
        target=_run_mock_ecu,
        args=(queue_conn, {0x10: bytes([0x7F, 0x10, 0x22])}),
    )
    t.start()
    result = _send_with_connection(queue_conn, "DiagnosticSessionControl", {"session_type": 3})
    t.join()

    assert result.success is False
    assert result.nrc_code == 0x22
    assert result.nrc_name == "ConditionsNotCorrect"


def test_timeout_returns_error_response():
    conn = QueueConnection()
    result = _send_with_connection(conn, "DiagnosticSessionControl", {"session_type": 1}, timeout=0.2)

    assert result.success is False
    assert result.error == "timeout"

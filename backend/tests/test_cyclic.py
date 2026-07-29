import time

import can
import pytest

from transmission.cyclic import CyclicTransmitter
from transmission.models import TxMessage


@pytest.fixture
def cyclic_bus_pair():
    tx = can.Bus(interface="virtual", channel="cyclic_test")
    rx = can.Bus(interface="virtual", channel="cyclic_test")
    yield tx, rx
    tx.shutdown()
    rx.shutdown()


def test_cyclic_not_running_before_start(cyclic_bus_pair):
    tx, _ = cyclic_bus_pair
    cyclic = CyclicTransmitter(tx)
    cyclic.add(TxMessage(arbitration_id=0x100, data=[0x01]))

    assert not cyclic.is_running(0x100)


def test_cyclic_running_after_start(cyclic_bus_pair):
    tx, _ = cyclic_bus_pair
    cyclic = CyclicTransmitter(tx)
    cyclic.add(TxMessage(arbitration_id=0x100, data=[0x01]))

    cyclic.start(0x100)
    cyclic.stop(0x100)

    assert not cyclic.is_running(0x100)


def test_cyclic_sends_message_after_start(cyclic_bus_pair):
    tx, rx = cyclic_bus_pair
    cyclic = CyclicTransmitter(tx)
    cyclic.add(TxMessage(arbitration_id=0x100, data=[0xAB], period_ms=50))

    cyclic.start(0x100)
    received = rx.recv(timeout=1.0)
    cyclic.stop(0x100)

    assert received is not None
    assert received.arbitration_id == 0x100


def test_cyclic_stops_cleanly(cyclic_bus_pair):
    tx, rx = cyclic_bus_pair
    cyclic = CyclicTransmitter(tx)
    cyclic.add(TxMessage(arbitration_id=0x200, data=[0x01], period_ms=50))

    cyclic.start(0x200)
    rx.recv(timeout=1.0)  # 시작 확인
    cyclic.stop(0x200)

    time.sleep(0.15)
    received = rx.recv(timeout=0.1)

    assert received is None


def test_cyclic_start_unknown_id_raises_error(cyclic_bus_pair):
    tx, _ = cyclic_bus_pair
    cyclic = CyclicTransmitter(tx)

    with pytest.raises(ValueError):
        cyclic.start(0x999)


def test_cyclic_remove_stops_running_message(cyclic_bus_pair):
    tx, rx = cyclic_bus_pair
    cyclic = CyclicTransmitter(tx)
    cyclic.add(TxMessage(arbitration_id=0x300, data=[0x01], period_ms=50))
    cyclic.start(0x300)
    rx.recv(timeout=1.0)

    cyclic.remove(0x300)

    time.sleep(0.15)
    received = rx.recv(timeout=0.1)
    assert received is None


def test_list_all_empty(cyclic_bus_pair):
    tx, _ = cyclic_bus_pair
    cyclic = CyclicTransmitter(tx)

    result = cyclic.list_all()

    assert result == []


def test_list_all_returns_added_messages(cyclic_bus_pair):
    tx, _ = cyclic_bus_pair
    cyclic = CyclicTransmitter(tx)
    cyclic.add(TxMessage(arbitration_id=0x100, data=[0x12, 0x34], period_ms=100))

    result = cyclic.list_all()

    assert len(result) == 1
    assert result[0]["id"] == 0x100
    assert list(result[0]["data"]) == [0x12, 0x34]
    assert result[0]["period_ms"] == 100


def test_list_all_running_status(cyclic_bus_pair):
    tx, _ = cyclic_bus_pair
    cyclic = CyclicTransmitter(tx)
    cyclic.add(TxMessage(arbitration_id=0x100, data=[0x01], period_ms=100))

    assert cyclic.list_all()[0]["running"] is False

    cyclic.start(0x100)
    assert cyclic.list_all()[0]["running"] is True

    cyclic.stop(0x100)
    assert cyclic.list_all()[0]["running"] is False


def test_list_all_excludes_removed_message(cyclic_bus_pair):
    tx, _ = cyclic_bus_pair
    cyclic = CyclicTransmitter(tx)
    cyclic.add(TxMessage(arbitration_id=0x100, data=[0x01], period_ms=100))
    cyclic.add(TxMessage(arbitration_id=0x200, data=[0x02], period_ms=200))

    cyclic.remove(0x100)

    result = cyclic.list_all()
    assert len(result) == 1
    assert result[0]["id"] == 0x200

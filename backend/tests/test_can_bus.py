import can
import pytest

from can_interface.config import CANConfig
from can_interface.bus import create_bus


def test_create_virtual_bus_returns_bus_instance():
    config = CANConfig(interface="virtual", channel="test", bitrate=500000)

    bus = create_bus(config)
    bus.shutdown()

    assert isinstance(bus, can.BusABC)


def test_send_message_is_received_on_same_channel(virtual_bus_pair):
    tx, rx = virtual_bus_pair
    msg = can.Message(arbitration_id=0x123, data=[0x01, 0x02], is_extended_id=False)

    tx.send(msg)
    received = rx.recv(timeout=1.0)

    assert received is not None


def test_received_message_has_correct_arbitration_id(virtual_bus_pair):
    tx, rx = virtual_bus_pair
    msg = can.Message(arbitration_id=0x123, data=[0x01], is_extended_id=False)

    tx.send(msg)
    received = rx.recv(timeout=1.0)

    assert received.arbitration_id == 0x123


def test_received_message_has_correct_data(virtual_bus_pair):
    tx, rx = virtual_bus_pair
    msg = can.Message(arbitration_id=0x200, data=[0xAB, 0xCD], is_extended_id=False)

    tx.send(msg)
    received = rx.recv(timeout=1.0)

    assert list(received.data) == [0xAB, 0xCD]


def test_create_bus_with_unknown_interface_raises_value_error():
    config = CANConfig(interface="unknown_hw", channel="test", bitrate=500000)

    with pytest.raises(ValueError):
        create_bus(config)

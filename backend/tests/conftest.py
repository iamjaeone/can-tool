import can
import pytest


@pytest.fixture
def virtual_bus_pair():
    tx = can.Bus(interface="virtual", channel="test")
    rx = can.Bus(interface="virtual", channel="test")
    yield tx, rx
    tx.shutdown()
    rx.shutdown()

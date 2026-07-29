import time

import can
import pytest

from can_interface.simulator import CANSimulator, SimulatorMessage


@pytest.fixture
def sim_bus_pair():
    tx = can.Bus(interface="virtual", channel="sim_test")
    rx = can.Bus(interface="virtual", channel="sim_test")
    yield tx, rx
    tx.shutdown()
    rx.shutdown()


def test_simulator_sends_messages_after_start(sim_bus_pair):
    tx, rx = sim_bus_pair
    messages = [SimulatorMessage(arbitration_id=0x100, data=[0x01, 0x02])]
    sim = CANSimulator(bus=tx, messages=messages, interval_sec=0.05)

    sim.start()
    received = rx.recv(timeout=1.0)
    sim.stop()

    assert received is not None


def test_simulator_sends_configured_message_id(sim_bus_pair):
    tx, rx = sim_bus_pair
    messages = [SimulatorMessage(arbitration_id=0x200, data=[0xFF])]
    sim = CANSimulator(bus=tx, messages=messages, interval_sec=0.05)

    sim.start()
    received = rx.recv(timeout=1.0)
    sim.stop()

    assert received.arbitration_id == 0x200


def test_default_simulator_changes_data_over_time(sim_bus_pair):
    tx, rx = sim_bus_pair
    sim = CANSimulator(bus=tx, interval_sec=0.02)

    sim.start()
    received = [rx.recv(timeout=1.0) for _ in range(4)]
    sim.stop()

    data_by_id = {}
    for msg in received:
        assert msg is not None
        data_by_id.setdefault(msg.arbitration_id, []).append(list(msg.data))

    assert data_by_id[0x100][0] != data_by_id[0x100][1]
    assert data_by_id[0x200][0] != data_by_id[0x200][1]


def test_simulator_stops_sending_after_stop(sim_bus_pair):
    tx, rx = sim_bus_pair
    messages = [SimulatorMessage(arbitration_id=0x100, data=[0x01])]
    sim = CANSimulator(bus=tx, messages=messages, interval_sec=0.05)

    sim.start()
    rx.recv(timeout=1.0)  # 시작 확인
    sim.stop()

    time.sleep(0.15)  # 3주기 대기
    received = rx.recv(timeout=0.1)

    assert received is None

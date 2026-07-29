import asyncio

import can
import pytest

from monitoring.models import CANMessageRecord
from monitoring.reader import CANReader


@pytest.fixture
def reader_bus_pair():
    tx = can.Bus(interface="virtual", channel="reader_test")
    rx = can.Bus(interface="virtual", channel="reader_test")
    yield tx, rx
    tx.shutdown()
    rx.shutdown()


async def test_reader_puts_message_on_queue(reader_bus_pair):
    tx, rx = reader_bus_pair
    queue: asyncio.Queue[CANMessageRecord] = asyncio.Queue()
    loop = asyncio.get_event_loop()
    reader = CANReader(rx, queue, loop)

    reader.start()
    tx.send(can.Message(arbitration_id=0x100, data=[0x01], is_extended_id=False))
    record = await asyncio.wait_for(queue.get(), timeout=2.0)
    reader.stop()

    assert isinstance(record, CANMessageRecord)


async def test_reader_record_has_correct_arbitration_id(reader_bus_pair):
    tx, rx = reader_bus_pair
    queue: asyncio.Queue[CANMessageRecord] = asyncio.Queue()
    loop = asyncio.get_event_loop()
    reader = CANReader(rx, queue, loop)

    reader.start()
    tx.send(can.Message(arbitration_id=0x200, data=[0xFF], is_extended_id=False))
    record = await asyncio.wait_for(queue.get(), timeout=2.0)
    reader.stop()

    assert record.arbitration_id == 0x200


def test_reader_stops_cleanly(reader_bus_pair):
    _, rx = reader_bus_pair
    loop = asyncio.new_event_loop()
    queue: asyncio.Queue[CANMessageRecord] = asyncio.Queue()
    reader = CANReader(rx, queue, loop)

    reader.start()
    reader.stop()

    assert not reader._thread.is_alive()

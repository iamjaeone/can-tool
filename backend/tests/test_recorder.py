import pytest

from monitoring.models import CANMessageRecord
from monitoring.recorder import MessageRecorder


def make_record(arb_id: int = 0x100, data: bytes = b"\x01\x02") -> CANMessageRecord:
    return CANMessageRecord(
        timestamp=1000.0,
        arbitration_id=arb_id,
        data=data,
        dlc=len(data),
        is_extended_id=False,
    )


def test_recorder_is_empty_before_start():
    recorder = MessageRecorder()

    assert recorder.message_count == 0


def test_recorder_ignores_message_when_not_recording():
    recorder = MessageRecorder()

    recorder.record(make_record())

    assert recorder.message_count == 0


def test_recorder_stores_message_after_start():
    recorder = MessageRecorder()
    recorder.start()

    recorder.record(make_record())

    assert recorder.message_count == 1


def test_recorder_clears_buffer_on_start():
    recorder = MessageRecorder()
    recorder.start()
    recorder.record(make_record())
    recorder.stop()

    recorder.start()

    assert recorder.message_count == 0


def test_recorder_respects_max_size():
    recorder = MessageRecorder(max_size=3)
    recorder.start()
    for _ in range(5):
        recorder.record(make_record())

    assert recorder.message_count == 3


def test_to_csv_has_correct_headers():
    recorder = MessageRecorder()

    csv = recorder.to_csv()

    assert csv.strip().split("\n")[0] == "timestamp,id,data,dlc,is_extended_id"


def test_to_csv_contains_message_data():
    recorder = MessageRecorder()
    recorder.start()
    recorder.record(make_record(arb_id=0x123, data=b"\xAB\xCD"))
    recorder.stop()

    csv = recorder.to_csv()

    assert "0x123" in csv
    assert "AB CD" in csv

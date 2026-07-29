import csv
import io
import threading
from collections import deque

from monitoring.models import CANMessageRecord


class MessageRecorder:
    def __init__(self, max_size: int = 10000):
        self._max_size = max_size
        self._buffer: deque[CANMessageRecord] = deque(maxlen=max_size)
        self._recording = False
        self._lock = threading.Lock()

    def start(self) -> None:
        with self._lock:
            self._buffer.clear()
            self._recording = True

    def stop(self) -> None:
        with self._lock:
            self._recording = False

    def record(self, record: CANMessageRecord) -> None:
        with self._lock:
            if self._recording:
                self._buffer.append(record)

    def to_csv(self) -> str:
        output = io.StringIO()
        writer = csv.writer(output, lineterminator="\n")
        writer.writerow(["timestamp", "id", "data", "dlc", "is_extended_id"])
        with self._lock:
            for rec in self._buffer:
                writer.writerow([
                    rec.timestamp,
                    f"0x{rec.arbitration_id:03X}",
                    " ".join(f"{b:02X}" for b in rec.data),
                    rec.dlc,
                    rec.is_extended_id,
                ])
        return output.getvalue()

    @property
    def is_recording(self) -> bool:
        return self._recording

    @property
    def message_count(self) -> int:
        return len(self._buffer)

import asyncio
import threading

import can

from monitoring.models import CANMessageRecord


class CANReader:
    def __init__(self, bus: can.BusABC, queue: asyncio.Queue, loop: asyncio.AbstractEventLoop):
        self._bus = bus
        self._queue = queue
        self._loop = loop
        self._stop_event = threading.Event()
        self._thread: threading.Thread | None = None

    def start(self) -> None:
        self._stop_event.clear()
        self._thread = threading.Thread(target=self._run, daemon=True)
        self._thread.start()

    def stop(self) -> None:
        self._stop_event.set()
        if self._thread:
            self._thread.join(timeout=2.0)

    def _run(self) -> None:
        while not self._stop_event.is_set():
            msg = self._bus.recv(timeout=0.1)
            if msg is not None:
                record = CANMessageRecord(
                    timestamp=msg.timestamp,
                    arbitration_id=msg.arbitration_id,
                    data=bytes(msg.data),
                    dlc=msg.dlc,
                    is_extended_id=msg.is_extended_id,
                )
                self._loop.call_soon_threadsafe(self._queue.put_nowait, record)

import threading
import time
from dataclasses import dataclass

import can


@dataclass
class SimulatorMessage:
    arbitration_id: int
    data: list[int]
    is_extended_id: bool = False


DEFAULT_MESSAGES = [
    SimulatorMessage(arbitration_id=0x100, data=[0x00, 0x00]),  # Engine RPM
    SimulatorMessage(arbitration_id=0x200, data=[0x00, 0x00]),  # Vehicle speed
]


class CANSimulator:
    def __init__(
        self,
        bus: can.BusABC,
        messages: list[SimulatorMessage] | None = None,
        interval_sec: float = 0.1,
    ):
        self._bus = bus
        self._messages = messages if messages is not None else DEFAULT_MESSAGES
        self._interval_sec = interval_sec
        self._counter = 0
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
            for sim_msg in self._messages:
                if self._stop_event.is_set():
                    return
                msg = can.Message(
                    arbitration_id=sim_msg.arbitration_id,
                    data=self._next_data(sim_msg),
                    is_extended_id=sim_msg.is_extended_id,
                )
                self._bus.send(msg)
                self._counter = (self._counter + 1) & 0xFFFF
            time.sleep(self._interval_sec)

    def _next_data(self, sim_msg: SimulatorMessage) -> list[int]:
        if sim_msg.arbitration_id == 0x100:
            return [(self._counter >> 8) & 0xFF, self._counter & 0xFF]
        if sim_msg.arbitration_id == 0x200:
            phase = self._counter % 200
            value = phase if phase <= 100 else 200 - phase
            return [0x00, value & 0xFF]
        return list(sim_msg.data)

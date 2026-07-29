import threading

import can

from transmission.models import TxMessage


class CyclicTransmitter:
    def __init__(self, bus: can.BusABC) -> None:
        self._bus = bus
        self._messages: dict[int, TxMessage] = {}
        self._threads: dict[int, tuple[threading.Thread, threading.Event]] = {}

    def add(self, msg: TxMessage) -> None:
        self._messages[msg.arbitration_id] = msg

    def remove(self, arbitration_id: int) -> None:
        self.stop(arbitration_id)
        self._messages.pop(arbitration_id, None)

    def start(self, arbitration_id: int) -> None:
        if arbitration_id not in self._messages:
            raise ValueError(f"Message {arbitration_id:#x} not added")
        if arbitration_id in self._threads:
            return
        msg = self._messages[arbitration_id]
        stop_event = threading.Event()
        thread = threading.Thread(target=self._run, args=(msg, stop_event), daemon=True)
        self._threads[arbitration_id] = (thread, stop_event)
        thread.start()

    def stop(self, arbitration_id: int) -> None:
        if arbitration_id in self._threads:
            thread, stop_event = self._threads.pop(arbitration_id)
            stop_event.set()
            thread.join(timeout=2.0)

    def stop_all(self) -> None:
        for arb_id in list(self._threads.keys()):
            self.stop(arb_id)

    def is_running(self, arbitration_id: int) -> bool:
        return arbitration_id in self._threads

    def list_all(self) -> list[dict]:
        return [
            {
                "id": msg.arbitration_id,
                "data": list(msg.data),
                "period_ms": msg.period_ms,
                "running": self.is_running(msg.arbitration_id),
            }
            for msg in self._messages.values()
        ]

    def _run(self, msg: TxMessage, stop_event: threading.Event) -> None:
        while not stop_event.is_set():
            self._bus.send(can.Message(
                arbitration_id=msg.arbitration_id,
                data=msg.data,
                is_extended_id=False,
            ))
            stop_event.wait(msg.period_ms / 1000.0)

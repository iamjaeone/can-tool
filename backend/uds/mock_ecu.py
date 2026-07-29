import threading

import can
import isotp


class MockECU:
    def __init__(self, bus: can.BusABC, request_id: int = 0x7DF, response_id: int = 0x7E8):
        self._bus = bus
        self._request_id = request_id
        self._response_id = response_id
        self._stop_event = threading.Event()
        self._thread: threading.Thread | None = None
        self._notifier: can.Notifier | None = None
        self._stack: isotp.NotifierBasedCanStack | None = None

    def start(self) -> None:
        self._notifier = can.Notifier(self._bus, [])
        addr = isotp.Address(
            isotp.AddressingMode.Normal_11bits,
            txid=self._response_id,
            rxid=self._request_id,
        )
        self._stack = isotp.NotifierBasedCanStack(
            bus=self._bus, notifier=self._notifier, address=addr
        )
        self._stack.start()
        self._stop_event.clear()
        self._thread = threading.Thread(target=self._run, daemon=True)
        self._thread.start()

    def stop(self) -> None:
        self._stop_event.set()
        if self._thread:
            self._thread.join(timeout=2.0)
        if self._stack:
            self._stack.stop()
        if self._notifier:
            self._notifier.stop()

    def _run(self) -> None:
        while not self._stop_event.is_set():
            data = self._stack.recv(block=True, timeout=0.1)
            if data:
                response = self._build_response(bytes(data))
                if response:
                    self._stack.send(response)

    def _build_response(self, payload: bytes) -> bytes | None:
        if not payload:
            return None
        service_id = payload[0]
        if service_id == 0x10:  # DiagnosticSessionControl
            session_type = payload[1] if len(payload) > 1 else 0x01
            return bytes([0x50, session_type, 0x00, 0x19, 0x01, 0xF4])
        if service_id == 0x11:  # ECUReset
            reset_type = payload[1] if len(payload) > 1 else 0x01
            return bytes([0x51, reset_type])
        if service_id == 0x22:  # ReadDataByIdentifier
            did_bytes = payload[1:3] if len(payload) >= 3 else b"\x00\x00"
            return bytes([0x62]) + did_bytes + b"\xDE\xAD\xBE\xEF"
        if service_id == 0x31:  # RoutineControl
            subf = payload[1] if len(payload) > 1 else 0x01
            rid_bytes = payload[2:4] if len(payload) >= 4 else b"\x00\x00"
            return bytes([0x71, subf]) + rid_bytes
        return None

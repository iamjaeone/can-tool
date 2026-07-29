import asyncio
import io
import json
import sys
import threading
import traceback
import webbrowser
from contextlib import asynccontextmanager
from dataclasses import asdict
from datetime import datetime
from pathlib import Path

import can
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import uvicorn

from can_interface.bus import create_bus
from can_interface.config import load_config
from can_interface.simulator import CANSimulator, SimulatorMessage
from monitoring.models import CANMessageRecord, to_ws_dict
from monitoring.reader import CANReader
from monitoring.recorder import MessageRecorder
from transmission.cyclic import CyclicTransmitter
from transmission.models import TxMessage
from uds.client import SUPPORTED_SERVICES, send_uds_request
from uds.mock_ecu import MockECU

DEFAULT_MESSAGES = [
    SimulatorMessage(arbitration_id=0x100, data=[0x12, 0x34]),
    SimulatorMessage(arbitration_id=0x200, data=[0x00, 0x64]),
    SimulatorMessage(arbitration_id=0x300, data=[0xAB, 0xCD, 0xEF]),
]


def get_frontend_dist() -> Path | None:
    if getattr(sys, "frozen", False):
        return Path(sys._MEIPASS) / "frontend_dist"
    return None


def _handle_control(cyclic: CyclicTransmitter, msg: dict) -> None:
    action = msg.get("action")
    arb_id = msg.get("id")
    if action == "cyclic_add":
        try:
            cyclic.add(TxMessage(arb_id, msg["data"], msg.get("period_ms", 100)))
        except (ValueError, KeyError):
            pass
    elif action == "cyclic_start":
        try:
            cyclic.start(arb_id)
        except ValueError:
            pass
    elif action == "cyclic_stop":
        cyclic.stop(arb_id)
    elif action == "cyclic_remove":
        cyclic.remove(arb_id)


@asynccontextmanager
async def lifespan(app: FastAPI):
    loop = asyncio.get_event_loop()
    message_queue: asyncio.Queue[CANMessageRecord] = asyncio.Queue()

    config = load_config()
    rx_bus = create_bus(config)
    tx_bus = create_bus(config)

    recorder = MessageRecorder()
    reader = CANReader(rx_bus, message_queue, loop)
    simulator = CANSimulator(tx_bus, DEFAULT_MESSAGES, interval_sec=0.3)
    cyclic = CyclicTransmitter(tx_bus)

    app.state.recorder = recorder
    app.state.tx_bus = tx_bus
    app.state.cyclic = cyclic
    app.state.clients: set[WebSocket] = set()
    app.state.config = config

    mock_ecu = None
    mock_ecu_bus = None
    if config.interface == "virtual":
        mock_ecu_bus = create_bus(config)
        mock_ecu = MockECU(mock_ecu_bus)
        mock_ecu.start()

    async def broadcast_loop():
        while True:
            record = await message_queue.get()
            recorder.record(record)
            msg = to_ws_dict(record)
            for ws in list(app.state.clients):
                try:
                    await ws.send_json(msg)
                except Exception:
                    app.state.clients.discard(ws)

    simulator.start()
    reader.start()
    broadcast_task = asyncio.create_task(broadcast_loop())

    yield

    broadcast_task.cancel()
    cyclic.stop_all()
    reader.stop()
    simulator.stop()
    if mock_ecu:
        mock_ecu.stop()
    rx_bus.shutdown()
    tx_bus.shutdown()
    if mock_ecu_bus:
        mock_ecu_bus.shutdown()


app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.websocket("/ws/can")
async def can_websocket(websocket: WebSocket):
    await websocket.accept()
    app.state.clients.add(websocket)
    try:
        while True:
            text = await websocket.receive_text()
            try:
                msg = json.loads(text)
                _handle_control(app.state.cyclic, msg)
            except json.JSONDecodeError:
                pass
    except WebSocketDisconnect:
        app.state.clients.discard(websocket)


@app.get("/api/can/cyclic")
def get_cyclic_list():
    return app.state.cyclic.list_all()


@app.post("/api/can/record/start")
def record_start():
    app.state.recorder.start()
    return {"status": "recording"}


@app.post("/api/can/record/stop")
def record_stop():
    app.state.recorder.stop()
    csv_content = app.state.recorder.to_csv()
    filename = f"can_log_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
    return StreamingResponse(
        io.StringIO(csv_content),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


class SendRequest(BaseModel):
    arbitration_id: int
    data: list[int]


@app.post("/api/can/send")
def send_single_shot(req: SendRequest):
    try:
        msg = TxMessage(req.arbitration_id, req.data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    app.state.tx_bus.send(can.Message(
        arbitration_id=msg.arbitration_id,
        data=msg.data,
        is_extended_id=False,
    ))
    return {"status": "sent"}


class UDSRequestBody(BaseModel):
    service: str
    params: dict
    request_id: int = 0x7DF
    response_id: int = 0x7E8
    timeout: float = 2.0


@app.post("/api/uds/request")
async def uds_request(req: UDSRequestBody):
    if req.service not in SUPPORTED_SERVICES:
        raise HTTPException(status_code=400, detail=f"Unsupported service: {req.service}")
    uds_bus = create_bus(app.state.config)
    try:
        result = await asyncio.get_event_loop().run_in_executor(
            None,
            lambda: send_uds_request(
                uds_bus, req.service, req.params,
                req.request_id, req.response_id, req.timeout,
            ),
        )
    finally:
        uds_bus.shutdown()
    return asdict(result)


FRONTEND_DIST = get_frontend_dist()

if FRONTEND_DIST and FRONTEND_DIST.exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")

    @app.get("/{full_path:path}")
    def serve_frontend(full_path: str):
        requested_file = FRONTEND_DIST / full_path
        if requested_file.is_file():
            return FileResponse(requested_file)
        return FileResponse(FRONTEND_DIST / "index.html")


def main():
    try:
        print("Starting CAN Monitor backend on http://127.0.0.1:8000")
        if getattr(sys, "frozen", False):
            threading.Timer(0.3, lambda: webbrowser.open("http://127.0.0.1:8000")).start()
        uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")
    except Exception:
        traceback.print_exc()
        if getattr(sys, "frozen", False):
            input("Press Enter to exit...")
        raise


if __name__ == "__main__":
    main()

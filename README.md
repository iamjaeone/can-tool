# CAN Monitor

Monitor CAN traffic, send messages, and run UDS diagnostics in the browser. I built it as a low-cost alternative to CANoe for basic monitoring.

Personal project, May to August 2026.

**[Open the demo](https://can-tool-demo-five.vercel.app)** (simulated traffic and UDS replies, no hardware needed)

![CAN Monitor showing CAN messages grouped by ID](docs/screenshot.png)

## Features

- **Monitor:** a raw trace of every message, or the latest value and period for each ID
- **Record:** save up to 10,000 messages to CSV
- **Freeze:** stop the screen without closing the connection
- **Send:** one message at a time, or on a period
- **UDS:** Diagnostic Session Control, ECU Reset, Read Data By Identifier, and Routine Control, as single requests or a sequence that stops at the first error

The raw trace draws only the rows on screen, so it can hold up to 100,000 messages.

## Run

You need Docker.

```bash
docker compose up -d
```

Open http://localhost:5173. By default the backend uses a virtual CAN bus with a mock ECU, so it works without hardware.

## Use real hardware

The backend works with PCAN and Vector interfaces. The Docker setup runs the virtual bus only, so install the vendor's driver and run both parts outside Docker:

```bash
cd backend
pip install -r requirements.txt
python main.py
```

```bash
cd frontend
npm install
npm run dev
```

Set these environment variables before you start the backend:

| Variable | Default | Values |
| --- | --- | --- |
| `CAN_INTERFACE` | `virtual` | `virtual`, `pcan`, `vector` |
| `CAN_CHANNEL` | `test` | Channel name of the interface |
| `CAN_BITRATE` | `500000` | Bit rate in bit/s |

> [!WARNING]
> The backend also sends simulated messages with IDs `0x100`, `0x200`, and `0x300`, on real hardware too. Remove `simulator.start()` in `backend/main.py` before you connect to a real bus.

## Test

```bash
docker compose exec backend pytest
docker compose exec frontend npm run test
```

## Built with

React, TypeScript, Vite, and Tailwind CSS in the frontend. Python, FastAPI, python-can, udsoncan, and can-isotp in the backend. Live messages use a WebSocket, and single requests use REST.

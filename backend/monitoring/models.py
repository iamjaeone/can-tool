from dataclasses import dataclass


@dataclass
class CANMessageRecord:
    timestamp: float
    arbitration_id: int
    data: bytes
    dlc: int
    is_extended_id: bool


def to_ws_dict(record: CANMessageRecord) -> dict:
    return {
        "timestamp": record.timestamp,
        "id": f"0x{record.arbitration_id:03X}",
        "data": " ".join(f"{b:02X}" for b in record.data),
        "dlc": record.dlc,
        "is_extended_id": record.is_extended_id,
    }

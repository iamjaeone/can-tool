from dataclasses import dataclass, field


@dataclass
class TxMessage:
    arbitration_id: int
    data: list[int]
    period_ms: int = 100

    def __post_init__(self) -> None:
        if not (0 <= self.arbitration_id <= 0x7FF):
            raise ValueError(f"ID out of range (0x000-0x7FF): {self.arbitration_id:#x}")
        if len(self.data) > 8:
            raise ValueError(f"Data too long (max 8 bytes): {len(self.data)}")
        if any(b < 0 or b > 255 for b in self.data):
            raise ValueError("Data contains invalid byte value (0-255)")
        if self.period_ms <= 0:
            raise ValueError(f"period_ms must be positive: {self.period_ms}")

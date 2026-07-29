import os
from dataclasses import dataclass

SUPPORTED_INTERFACES = {"virtual", "pcan", "vector"}


@dataclass
class CANConfig:
    interface: str
    channel: str
    bitrate: int


def load_config() -> CANConfig:
    return CANConfig(
        interface=os.getenv("CAN_INTERFACE", "virtual"),
        channel=os.getenv("CAN_CHANNEL", "test"),
        bitrate=int(os.getenv("CAN_BITRATE", "500000")),
    )

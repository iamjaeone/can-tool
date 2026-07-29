import can

from can_interface.config import CANConfig, SUPPORTED_INTERFACES


def create_bus(config: CANConfig) -> can.BusABC:
    if config.interface not in SUPPORTED_INTERFACES:
        raise ValueError(f"Unsupported CAN interface: '{config.interface}'. Supported: {SUPPORTED_INTERFACES}")
    return can.Bus(interface=config.interface, channel=config.channel, bitrate=config.bitrate)

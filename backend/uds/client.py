from dataclasses import dataclass

import can
import isotp
import udsoncan
from udsoncan.client import Client, default_client_config
from udsoncan.connections import PythonIsoTpV2Connection
from udsoncan.exceptions import NegativeResponseException, TimeoutException
from udsoncan.ResponseCode import ResponseCode

SUPPORTED_SERVICES = frozenset({
    "DiagnosticSessionControl",
    "ECUReset",
    "ReadDataByIdentifier",
    "RoutineControl",
})


@dataclass
class UDSResponse:
    success: bool
    service: str
    raw_response: str | None = None
    nrc_code: int | None = None
    nrc_name: str | None = None
    error: str | None = None


class _RawDidCodec(udsoncan.DidCodec):
    def encode(self, val):
        return val if isinstance(val, bytes) else bytes(val)

    def decode(self, payload):
        return bytes(payload)

    def __len__(self):
        raise udsoncan.DidCodec.ReadAllRemainingData


def send_uds_request(
    bus: can.BusABC,
    service: str,
    params: dict,
    request_id: int = 0x7DF,
    response_id: int = 0x7E8,
    timeout: float = 2.0,
) -> UDSResponse:
    notifier = can.Notifier(bus, [])
    addr = isotp.Address(isotp.AddressingMode.Normal_11bits, txid=request_id, rxid=response_id)
    stack = isotp.NotifierBasedCanStack(bus=bus, notifier=notifier, address=addr)
    conn = PythonIsoTpV2Connection(stack)
    try:
        return _send_with_connection(conn, service, params, timeout)
    finally:
        notifier.stop()


def _send_with_connection(conn, service: str, params: dict, timeout: float = 2.0) -> UDSResponse:
    config = dict(default_client_config)
    config["request_timeout"] = timeout
    if service == "ReadDataByIdentifier":
        config["data_identifiers"] = {params["did"]: _RawDidCodec()}

    with Client(conn, config=config) as client:
        return _dispatch(client, service, params)


def _dispatch(client: Client, service: str, params: dict) -> UDSResponse:
    try:
        resp = _call_service(client, service, params)
        raw = " ".join(f"{b:02X}" for b in resp.original_payload)
        return UDSResponse(success=True, service=service, raw_response=raw)
    except NegativeResponseException as e:
        nrc = e.response.code
        return UDSResponse(
            success=False,
            service=service,
            nrc_code=nrc,
            nrc_name=ResponseCode.get_name(nrc),
        )
    except TimeoutException:
        return UDSResponse(success=False, service=service, error="timeout")


def _call_service(client: Client, service: str, params: dict):
    if service == "DiagnosticSessionControl":
        return client.change_session(params["session_type"])
    if service == "ECUReset":
        return client.ecu_reset(params["reset_type"])
    if service == "ReadDataByIdentifier":
        return client.read_data_by_identifier([params["did"]])
    if service == "RoutineControl":
        subf = params["subfunction"]
        rid = params["routine_id"]
        if subf == 1:
            return client.start_routine(rid)
        if subf == 2:
            return client.stop_routine(rid)
        return client.get_routine_result(rid)
    raise ValueError(f"Unsupported service: {service}")

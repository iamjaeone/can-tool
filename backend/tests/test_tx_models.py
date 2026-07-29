import pytest

from transmission.models import TxMessage


def test_tx_message_valid_creation():
    msg = TxMessage(arbitration_id=0x100, data=[0x12, 0x34])

    assert msg.arbitration_id == 0x100
    assert msg.data == [0x12, 0x34]


def test_tx_message_id_over_max_raises_error():
    with pytest.raises(ValueError):
        TxMessage(arbitration_id=0x800, data=[])


def test_tx_message_negative_id_raises_error():
    with pytest.raises(ValueError):
        TxMessage(arbitration_id=-1, data=[])


def test_tx_message_data_too_long_raises_error():
    with pytest.raises(ValueError):
        TxMessage(arbitration_id=0x100, data=[0] * 9)


def test_tx_message_invalid_byte_raises_error():
    with pytest.raises(ValueError):
        TxMessage(arbitration_id=0x100, data=[256])


def test_tx_message_default_period_is_100ms():
    msg = TxMessage(arbitration_id=0x100, data=[])

    assert msg.period_ms == 100


def test_tx_message_zero_period_raises_error():
    with pytest.raises(ValueError):
        TxMessage(arbitration_id=0x100, data=[], period_ms=0)

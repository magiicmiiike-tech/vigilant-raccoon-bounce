import json
from backend.telephony.twilio_webhook import handle_twilio_webhook


def load_fixture():
    with open("data/seeds/twilio_events.json") as f:
        data = json.load(f)
    return data[0]


def test_twilio_webhook_happy_path():
    payload = load_fixture()
    resp = handle_twilio_webhook(payload)
    assert resp["status"] == "ok"
    assert resp["data"]["call_sid"] == payload["CallSid"]
    assert resp["data"]["terminal"] is True


def test_twilio_webhook_missing_field():
    payload = {"From": "+123"}  # missing To and CallSid
    resp = handle_twilio_webhook(payload)
    assert resp["status"] == "error"
    assert "missing_CallSid" in resp["reason"]

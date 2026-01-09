import json
from backend.billing.stripe_webhook import handle_stripe_event


def load_fixture():
    with open("data/seeds/stripe_events.json") as f:
        data = json.load(f)
    return data[0]


def test_stripe_event_processing_idempotent():
    evt = load_fixture()
    # First time: processed True
    r1 = handle_stripe_event(evt)
    assert r1["status"] == "ok" and r1["processed"] is True

    # Duplicate: processed False
    r2 = handle_stripe_event(evt)
    assert r2["status"] == "ok" and r2["processed"] is False


def test_stripe_missing_fields():
    r = handle_stripe_event({})
    assert r["status"] == "error"

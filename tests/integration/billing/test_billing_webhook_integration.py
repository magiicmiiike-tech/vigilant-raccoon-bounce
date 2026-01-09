import requests
import json
import time

BASE = "http://localhost:3001"


def test_billing_webhook_endpoint_up():
    # Wait a moment for service to be ready
    time.sleep(2)
    r = requests.get(f"{BASE}/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_billing_process_webhook():
    evt = {"id": "evt_integration_1", "type": "invoice.payment_succeeded", "data": {"object": {"id": "in_1"}}}
    r = requests.post(f"{BASE}/webhook", json=evt, timeout=10)
    assert r.status_code == 200
    j = r.json()
    assert j.get("status") == "ok"
    assert j.get("processed") in (True,)

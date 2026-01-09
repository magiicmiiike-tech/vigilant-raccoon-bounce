"""
Simple Twilio webhook handler simulation for unit tests.
This is intentionally lightweight and has no external dependencies so tests run in CI without infra.
"""
from typing import Dict


def handle_twilio_webhook(payload: Dict) -> Dict:
    """Parse a Twilio webhook-like payload and return a normalized dict.
    Expects keys like 'From', 'To', 'CallSid', 'CallStatus'."""
    required = ["From", "To", "CallSid"]
    for r in required:
        if r not in payload:
            return {"status": "error", "reason": f"missing_{r}"}

    normalized = {
        "from": payload.get("From"),
        "to": payload.get("To"),
        "call_sid": payload.get("CallSid"),
        "status": payload.get("CallStatus", "unknown"),
        "raw": payload,
    }

    # Simple business logic: treat 'completed' as terminal
    if normalized["status"] == "completed":
        normalized["terminal"] = True
    else:
        normalized["terminal"] = False

    return {"status": "ok", "data": normalized}

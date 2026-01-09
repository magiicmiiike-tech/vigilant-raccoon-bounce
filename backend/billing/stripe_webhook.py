"""
Lightweight Stripe webhook handler simulation for unit tests.
Maintains an in-memory idempotency set for tests; production should use persistent store.
"""
from typing import Dict

_PROCESSED_EVENT_IDS = set()


def handle_stripe_event(event: Dict) -> Dict:
    """Process a Stripe event. Returns status and whether it was processed or skipped (idempotency)."""
    event_id = event.get("id")
    if not event_id:
        return {"status": "error", "reason": "missing_id"}

    if event_id in _PROCESSED_EVENT_IDS:
        return {"status": "ok", "processed": False, "reason": "duplicate_event"}

    # Simple validation
    if event.get("type") is None:
        return {"status": "error", "reason": "missing_type"}

    # Simulate processing (e.g., update billing records, emit invoices, etc.)
    _PROCESSED_EVENT_IDS.add(event_id)

    return {"status": "ok", "processed": True}

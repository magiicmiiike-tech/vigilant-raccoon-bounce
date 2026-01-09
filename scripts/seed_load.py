"""
Seed loader script for demo/test data. This is intentionally dependency-light.
Run locally with: python scripts/seed_load.py
"""
import json
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent / "data" / "seeds"


def load_json(filename: str):
    p = BASE / filename
    if not p.exists():
        print(f"[seed] missing: {p}")
        return []
    with p.open() as f:
        return json.load(f)


if __name__ == "__main__":
    tenants = load_json("tenants.json")
    users = load_json("users.json")
    calls = load_json("calls.json")
    stripe = load_json("stripe_events.json")
    twilio = load_json("twilio_events.json")

    print("Loaded seeds:")
    print(f"  tenants: {len(tenants)}")
    print(f"  users: {len(users)}")
    print(f"  calls: {len(calls)}")
    print(f"  stripe events: {len(stripe)}")
    print(f"  twilio events: {len(twilio)}")

    # Print a sample to help debugging in CI logs
    if tenants:
        print("Sample tenant:", tenants[0])
    if users:
        print("Sample user:", users[0])

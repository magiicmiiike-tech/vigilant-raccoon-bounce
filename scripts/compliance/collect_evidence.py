"""
Simple compliance evidence collector (SOC2 helper) - gathers config, manifests, and logs into a tarball for an auditor.
This is a lightweight utility meant for local or CI runs (requires read access to resources).
"""
import os
import tarfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "sre" / "evidence"
OUT.mkdir(parents=True, exist_ok=True)

def collect(paths, out_name="evidence_bundle.tar.gz"):
    out_file = OUT / out_name
    with tarfile.open(out_file, "w:gz") as tar:
        for p in paths:
            full = ROOT / p
            if full.exists():
                tar.add(full, arcname=p)
            else:
                print(f"[collect] missing: {p}")
    print(f"Saved evidence bundle: {out_file}")

if __name__ == "__main__":
    paths = [
        "infrastructure/terraform",
        "infrastructure/kubernetes",
        "charts",
        ".github/workflows/ci.yml",
        "sre/soc2_audit.sh",
    ]
    collect(paths)

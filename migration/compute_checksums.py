"""
Compute SHA256 checksums for files listed in a CSV mapping (source_path). Produces checksums.json
Run: python compute_checksums.py file_mappings_expanded.csv
"""
import sys
from pathlib import Path
import hashlib
import json
import csv

ROOT = Path(__file__).resolve().parent

def sha256_file(path: Path):
    h = hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(8192), b''):
            h.update(chunk)
    return h.hexdigest()

if __name__ == '__main__':
    csv_in = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'file_mappings_expanded.csv'
    out = ROOT / 'checksums.json'
    if not csv_in.exists():
        print(f"CSV mapping {csv_in} not found. Run generate_file_mappings.py first.")
        sys.exit(1)

    checksums = {}
    with csv_in.open() as fh:
        reader = csv.DictReader(fh)
        for r in reader:
            src = Path(r['source_path'])
            if src.exists() and src.is_file():
                checksums[str(src)] = sha256_file(src)
            elif src.exists() and src.is_dir():
                # compute per-file checksums for directory
                for f in src.rglob('*'):
                    if f.is_file():
                        checksums[str(f)] = sha256_file(f)
            else:
                checksums[str(src)] = None

    out.write_text(json.dumps(checksums, indent=2))
    print(f"Wrote {out} with {len(checksums)} entries")

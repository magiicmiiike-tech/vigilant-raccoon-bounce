"""
Expand `migration/manifest_inventory.json` into a per-file mapping CSV and suggest preliminary targets.
Run: python generate_file_mappings.py
"""
import json
import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MANIFEST = ROOT / "manifest_inventory.json"
OUT = ROOT / "file_mappings_expanded.csv"

# heuristics: map by keyword
MAPPING_RULES = [
    ("/backend/", "dukat-consolidated/backend/"),
    ("/frontend/", "dukat-consolidated/frontend/"),
    ("/ml-models/", "dukat-consolidated/ml-models/"),
    ("/sdk/", "dukat-consolidated/sdk/"),
    ("/infrastructure/", "dukat-consolidated/infrastructure/"),
    ("/telephony/", "dukat-consolidated/telephony/"),
    ("/agent/", "dukat-consolidated/agent/"),
    ("/tests/", "dukat-consolidated/tests/"),
    ("/docs/", "dukat-consolidated/docs/"),
]

if not MANIFEST.exists():
    print(f"ERROR: {MANIFEST} not found. Run inventory generator first.")
    raise SystemExit(1)

manifest = json.loads(MANIFEST.read_text())
all_files = []
# manifest contains many lists; combine them if present
for key in ['package_jsons','requirements','dockerfiles','workflows']:
    files = manifest.get(key, [])
    all_files.extend(files)

# also include any other list fields
for k, v in manifest.items():
    if isinstance(v, list) and k not in ['package_jsons','requirements','dockerfiles','workflows']:
        for p in v:
            if isinstance(p, str) and p.lower().endswith(('.js','.py','.ts','.yml','.yaml','.tf','.sql','.json')):
                all_files.append(p)

mappings = []
for p in sorted(set(all_files)):
    target = 'dukat-consolidated/others'
    for pattern, dest in MAPPING_RULES:
        if pattern in p.replace('\\','/'):
            name = p.split(pattern)[-1]
            # infer service folder from next path segment
            seg = name.split('/')[0]
            target = str(Path(dest) / seg)
            break
    mappings.append((p, target, 'copy', 'auto-mapped by generate_file_mappings.py'))

with OUT.open('w', newline='', encoding='utf-8') as fh:
    writer = csv.writer(fh)
    writer.writerow(['source_path','target_path','action','notes'])
    for row in mappings:
        writer.writerow(row)

print(f"Wrote {OUT} with {len(mappings)} mappings")

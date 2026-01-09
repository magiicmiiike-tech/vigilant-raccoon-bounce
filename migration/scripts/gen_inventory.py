#!/usr/bin/env python3
"""
Generate inventory.json for migration.
Usage:
  python gen_inventory.py --roots ROOT1 ROOT2 --output ../inventory.json [--max-size BYTES] [--dry-run]

This script skips common generated folders (node_modules, .git, .venv, dist, build, __pycache__).
It computes sha256 checksums for files up to --max-size (default 10MB) to avoid very long runs.
"""
import argparse
import hashlib
import json
from pathlib import Path
import sys

EXCLUDE_DIRS = {"node_modules", ".git", ".venv", "dist", "build", "__pycache__", ".pytest_cache"}


def is_excluded(path: Path):
    for part in path.parts:
        if part in EXCLUDE_DIRS:
            return True
    return False


def sha256_file(path: Path, max_size: int):
    try:
        if path.stat().st_size > max_size:
            return None
        h = hashlib.sha256()
        with path.open("rb") as f:
            for chunk in iter(lambda: f.read(8192), b""):
                h.update(chunk)
        return h.hexdigest()
    except Exception as e:
        return None


def scan_root(root: Path, max_size: int, dry_run: bool):
    items = []
    root = root.resolve()
    for p in root.rglob("*"):
        try:
            if p.is_dir():
                if is_excluded(p):
                    # skip descending into excluded dirs
                    continue
                else:
                    continue
            if not p.is_file():
                continue
            if is_excluded(p):
                continue
            rel = p.relative_to(root)
            entry = {
                "source_root": str(root),
                "path": str(rel),
                "size": p.stat().st_size,
                "sha256": None,
            }
            if not dry_run:
                entry["sha256"] = sha256_file(p, max_size)
            items.append(entry)
        except Exception as e:
            # record error for this path
            items.append({"source_root": str(root), "path": str(p), "error": str(e)})
    return items


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--roots", nargs="+", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--max-size", type=int, default=10*1024*1024)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    all_items = []
    for r in args.roots:
        root = Path(r)
        if not root.exists():
            print(f"Warning: root path does not exist: {root}", file=sys.stderr)
            continue
        print(f"Scanning {root} (dry_run={args.dry_run})...")
        items = scan_root(root, args.max_size, args.dry_run)
        all_items.extend(items)

    out = {
        "generated_by": "gen_inventory.py",
        "roots": args.roots,
        "item_count": len(all_items),
        "items": all_items,
    }

    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with out_path.open("w", encoding="utf-8") as f:
        json.dump(out, f, indent=2)
    print(f"Wrote {out_path} with {len(all_items)} items")

if __name__ == "__main__":
    main()

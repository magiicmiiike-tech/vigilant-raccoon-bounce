"""
Apply mappings from file_mappings_expanded.csv into the repository.
Usage:
  python apply_mappings.py [--dry-run] [--branch NAME]

Behavior:
 - By default runs a dry-run and writes migration/dry_run_report.json with statuses.
 - With --apply (or --branch provided), creates a new branch and commits the copied files.
 - Does not push to remote.
"""
import argparse
import csv
import json
from pathlib import Path
import shutil
import hashlib
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
MIGRATION = ROOT / 'migration'
CSV = MIGRATION / 'file_mappings_expanded.csv'
CHECKSUMS = MIGRATION / 'checksums.json'
REPORT = MIGRATION / 'dry_run_report.json'

BRANCH_PREFIX = 'migration/staged-copy-1'


def sha256_file(path: Path):
    h = hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(8192), b''):
            h.update(chunk)
    return h.hexdigest()


def run_git(cmd_args, cwd=ROOT):
    return subprocess.check_output(['git'] + cmd_args, cwd=cwd, text=True).strip()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--apply', action='store_true', help='Apply changes and commit on a new branch')
    parser.add_argument('--branch', type=str, default=BRANCH_PREFIX, help='Branch name to create when applying')
    args = parser.parse_args()

    if not CSV.exists():
        print('Mapping CSV not found. Generate it first.')
        sys.exit(1)
    if not CHECKSUMS.exists():
        print('Checksums not found. Run compute_checksums.py first.')
        sys.exit(1)

    checksums = json.loads(CHECKSUMS.read_text())
    report = {'summary': {'copied': 0, 'skipped': 0, 'errors': 0}, 'files': []}

    with CSV.open() as fh:
        reader = csv.DictReader(fh)
        for r in reader:
            src = Path(r['source_path'])
            tgt = r['target_path']
            # Normalize target: strip leading 'dukat-consolidated/' if present
            if tgt.startswith('dukat-consolidated/'):
                tgt_rel = tgt[len('dukat-consolidated/'):] or '.'
            else:
                tgt_rel = tgt
            # Build absolute target path inside repo
            target_path = ROOT / tgt_rel
            try:
                if not src.exists():
                    report['files'].append({'source': str(src), 'target': str(target_path), 'status': 'missing_source'})
                    report['summary']['errors'] += 1
                    continue
                # If source is a file, copy directly. If dir, copy tree into target dir
                if src.is_file():
                    target_path.parent.mkdir(parents=True, exist_ok=True)
                    # If file exists and checksum matches, skip
                    src_hash = checksums.get(str(src))
                    if target_path.exists() and target_path.is_file():
                        tgt_hash = sha256_file(target_path)
                        if src_hash and tgt_hash == src_hash:
                            report['files'].append({'source': str(src), 'target': str(target_path), 'status': 'skipped_identical'})
                            report['summary']['skipped'] += 1
                            continue
                    shutil.copy2(src, target_path)
                    # compute hash
                    new_hash = sha256_file(target_path)
                    match = (checksums.get(str(src)) == new_hash)
                    status = 'copied_and_verified' if match else 'copied_mismatch'
                    report['files'].append({'source': str(src), 'target': str(target_path), 'status': status, 'expected_hash': checksums.get(str(src)), 'actual_hash': new_hash})
                    if status == 'copied_and_verified':
                        report['summary']['copied'] += 1
                    else:
                        report['summary']['errors'] += 1
                elif src.is_dir():
                    # replicate directory tree
                    for f in src.rglob('*'):
                        if f.is_file():
                            rel = f.relative_to(src)
                            dest = target_path / rel
                            dest.parent.mkdir(parents=True, exist_ok=True)
                            src_hash = checksums.get(str(f))
                            if dest.exists() and dest.is_file():
                                tgt_hash = sha256_file(dest)
                                if src_hash and tgt_hash == src_hash:
                                    report['files'].append({'source': str(f), 'target': str(dest), 'status': 'skipped_identical'})
                                    report['summary']['skipped'] += 1
                                    continue
                            shutil.copy2(f, dest)
                            new_hash = sha256_file(dest)
                            match = (checksums.get(str(f)) == new_hash)
                            status = 'copied_and_verified' if match else 'copied_mismatch'
                            report['files'].append({'source': str(f), 'target': str(dest), 'status': status, 'expected_hash': checksums.get(str(f)), 'actual_hash': new_hash})
                            if status == 'copied_and_verified':
                                report['summary']['copied'] += 1
                            else:
                                report['summary']['errors'] += 1
                else:
                    report['files'].append({'source': str(src), 'target': str(target_path), 'status': 'unknown_type'})
                    report['summary']['errors'] += 1
            except Exception as e:
                report['files'].append({'source': str(src), 'target': str(target_path), 'status': 'error', 'error': str(e)})
                report['summary']['errors'] += 1

    # write report
    REPORT.write_text(json.dumps(report, indent=2))
    print(f"Wrote report to {REPORT}. Summary: {report['summary']}")

    if args.apply:
        # create branch and commit changes
        try:
            current = run_git(['rev-parse', '--abbrev-ref', 'HEAD'])
            print(f'Current branch is {current}. Creating new branch {args.branch}')
            run_git(['checkout', '-b', args.branch])
            # add staged paths under repo root - add only files that were 'copied_and_verified' or 'skipped_identical'
            to_add = [f['target'] for f in report['files'] if f['status'] in ('copied_and_verified','skipped_identical')]
            if not to_add:
                print('No files to add/commit. Exiting.')
                run_git(['checkout', current])
                sys.exit(0)
            run_git(['add'] + to_add)
            run_git(['commit', '-m', f'Migration: staged copy ({len(to_add)} files)'])
            print(f'Committed {len(to_add)} files on branch {args.branch}.')
            print('Migration branch created locally. No remote push performed.')
        except subprocess.CalledProcessError as e:
            print('Git error:', e.output)
            sys.exit(1)

if __name__ == '__main__':
    main()

# Migration artifacts (draft)

What I created:
- `dependency_graph.dot` — high-level component dependency graph (Graphviz DOT, draft)
- `file_mappings_draft.csv` — hand-curated top-level mapping (draft)
- `generate_file_mappings.py` — expands `manifest_inventory.json` into `file_mappings_expanded.csv`
- `compute_checksums.py` — computes SHA256 for files referenced in mappings and writes `checksums.json`

Next steps (recommended):
1. Review `file_mappings_draft.csv` for service-by-service mapping corrections.
2. Run `python generate_file_mappings.py` to create `file_mappings_expanded.csv`.
3. Review the expanded CSV and adjust target folders as needed.
4. Run `python compute_checksums.py file_mappings_expanded.csv` to collect checksums (for verification and audit log).
5. After review & sign-off, run a staged copy script (not yet included) that:
   - copies files into `dukat-consolidated` targets under a migration branch
   - verifies checksums post-copy
   - runs tests for the moved component
   - only after successful validation: commits changes to migration branch

Security notes:
- Never commit secrets or private keys; update `.gitignore` and ensure `.env` examples are used instead.
- Use ExternalSecrets / Vault / AWS Secrets Manager for production secrets. See `infrastructure/terraform/modules/secrets`.

If this draft looks good, I can expand the per-file mapping and prepare a safe, staged copy script that uses checksums to verify integrity.  
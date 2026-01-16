# Migration Plan (Draft)

## Goal
Consolidate selected source repositories into `dukat-consolidated` with minimal disruption, preserving history where possible, validating with tests and CI on every step.

## Strategy
- Work on a new branch `migration/phase2-inventory`.
- Produce an inventory JSON that maps source path → proposed destination path and includes a checksum (sha256) for each file.
- Exclude: `node_modules/`, build outputs, caches, `.venv/`, `.pytest_cache/`.
- Include manifests: `package.json`, `pnpm-workspace.yaml`, `requirements*.txt`, `pyproject.toml`, `Dockerfile`, `Dockerfile.*`, `*.tf`, `*.yml` under `deployment` and `.github/workflows`.

## Steps
1. Create inventory and dependency graph (automated script `scripts/gen_inventory.py`).
2. Review and sign-off on inventory file (.json or .csv).
3. For each top-level component (SDK, agent, backend, frontend, infra):
   - Create a dedicated folder under `dukat-consolidated/` (e.g., `sdk/js`, `agent/`, `backend/services/auth`) matching existing logical boundaries.
   - Copy files using `git checkout --patch` or `git-filter-repo` if history preservation is needed (ask if history per-file is required).
   - Update internal imports and monorepo root config (`pnpm-workspace.yaml`, `package.json`) as needed.
   - Run CI (quick + full) and fix issues in a PR.
4. Add checksums and a migration-log entry per component.
5. Repeat until all targeted components are migrated.

## Validation
- Run quick CI (`.github/workflows/ci-quick.yml`) after each component migration.
- Run full CI when a logical subgroup is completed.
- Manual smoke tests for telephony and voice features (Docker compose / local stacks) for components that require external services.

## Rollback plan
- Each component migration is a PR — reject/close to rollback.
- Migration log contains reverse actions and checksum records.

## Questions for you
- Do you want file history preserved for each migrated file (via `git-filter-repo` / subtree merges), or would you prefer a clean copy + preservation of checksums only?
- Should I open the branch and push these inventory/plan artifacts to remote (I will not perform file moves without explicit approval)?

---

If you confirm, I'll generate `migration/inventory.json` and `scripts/gen_inventory.py` to automate the rest and open `migration/phase2-inventory` containing the artifacts for your review.

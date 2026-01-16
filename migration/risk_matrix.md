# Migration risk matrix (draft)

| Risk | Impact | Likelihood | Mitigation / Action |
|------|--------|------------|---------------------|
| Secrets accidentally committed during copy | High | Medium | Use `.env.example`, scan repo for secrets (git-secrets), enforce pre-commit hooks, use Vault/Secrets Manager. |
| Breaking imports after moving files | High | High | Use automated refactoring scripts that update imports; run unit/integration tests per service after move. |
| Dependency/version conflicts | Medium | High | Consolidate lockfiles; pin versions; run SCA (Dependabot/OSS-SCA) and resolve conflicts before merge. |
| Missing infra configuration (e.g., provider differences) | High | Medium | Validate Terraform modules; run `terraform plan` in a sandbox; add CI checks. |
| Data migration errors (DB schema mismatch) | High | Medium | Use migration scripts with versioning (Flyway, Alembic, Liquibase), backup DBs, and run integration tests against migration test DBs. |
| Loss of auditability / Git history | Medium | Low | Use `git-subtree` or `git-filter-repo` if history preservation is required. |
| Mobile store assets & signing missing | High | High | Request provisioning profiles/keystore from the product team. Provide an opt-in process for storing signing material in secure secret stores only. |

Recommendations:
- Always run a dry-run copy producing checksums and a changelog before any destructive or git-moving operation. Keep the `dukat-consolidated` folder write-protected until sign-off for a given batch.
- Enforce pre-merge CI checks that include linting, unit tests, SCA, and secrets scanning.


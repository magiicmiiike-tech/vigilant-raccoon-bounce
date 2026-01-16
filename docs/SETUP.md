# Setup & Deployment Quickstart

## Prerequisites
- AWS account with permissions to provision VPC/EKS/Terraform resources
- An S3 bucket for terraform state
- K8s cluster created by Terraform
- ArgoCD installed in the cluster
- ExternalSecrets operator installed in the cluster

## Steps
1. Configure secrets (Vault/Secrets Manager) and add entries for services.
2. terraform init && terraform apply -var-file=enterprise.tfvars
3. Install Istio and configure mTLS (apply `infrastructure/kubernetes/istio/peer-authentication-mtls.yaml`)
4. Install ExternalSecrets and create `external-secret-auth.yaml` for auth-service
5. Use ArgoCD to sync `infrastructure/kubernetes/argocd/auth-service-application.yaml`
6. Run smoke tests: `sre/k6/voice-performance.js` with k6

## Developer Local
- For local dev of the frontend: cd `frontend/marketing`; pnpm install && pnpm dev
- For local tests: Python 3.12 required. Install Python 3.12 and ensure `python` and `pip` are on PATH, then run: `pip install -r requirements-dev.txt && pytest`.
- Node & tooling: Use Node 20 and pnpm 8+ for frontend/backend tasks.
- Windows users: prefer WSL (Ubuntu) or Git Bash to avoid path and shell differences; run Node/pnpm and Python commands inside WSL for consistent behavior.

## Seeding & sample data ✅
- Sample fixtures are available under `data/seeds/` (tenants, users, calls, Stripe & Twilio events).
- Quick local seed load (no DB required): `python scripts/seed_load.py` — prints counts and sample records.
- Use these fixtures in unit tests and CI to validate webhooks and reconciliation logic without external services.
- If you want to load into a real DB, adapt `scripts/seed_load.py` or use existing typescript seed scripts under `internal/archive/.../scripts/seed-data.ts` as a reference.

## Troubleshooting
- If secrets are not present, pods will crash due to missing env vars. Verify ExternalSecrets logs.
- For debugging network issues, inspect istio-proxy logs and ArgoCD app sync status.
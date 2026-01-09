# Dukat Consolidated (Enterprise Voice AI SaaS)

This repository is a consolidation of `dukat-voice-saas` and `vigilant-raccoon-bounce` aimed at producing a Fortune-500-grade, regulated-industry-ready Voice AI SaaS codebase.

Structure:
- /agent — real-time orchestrator, memory layer, agent core
- /backend — microservices (auth, billing, telephony, analytics)
- /infrastructure — terraform modules & k8s manifests (Istio, ExternalSecrets, ArgoCD)
- /frontend — marketing site and admin portals
- /sre — performance and compliance scripts (k6, SOC2 helpers)
- /docs — architecture and runbooks

Quickstart (local dev):
- Use the infra playbook in `/docs/EXECUTIVE_PLAYBOOK.md` to bootstrap resources.

This is the initial consolidation checkpoint — many services are stubs or copies of originals; next steps add tests, integrate CI for deployments, and complete missing modules (external secrets, model registry, production TTS/ASR wiring).

How to run locally (quick):

- Install Python 3.12 and dependencies: `python -m pip install -r requirements-dev.txt`
- Run unit tests: `pytest -q`
- Start local stack (Postgres, Redis, agent, billing): `make compose` or `docker-compose -f docker-compose.dev.yml up --build`
- Run integration tests: `make test-integration`

## Secrets & CI (when ready)

- We do not store secrets in the repository. Use a secrets backend (AWS Secrets Manager or HashiCorp Vault) and ExternalSecrets to inject values into Kubernetes.
- To add pipeline secrets for GitHub Actions, add the following repository secrets via Settings → Secrets → Actions:
  - AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY (for Terraform apply)
  - TF_STATE_S3_BUCKET and TF_STATE_S3_KEY (for remote TF state, if applicable)
  - DOCKERHUB_USERNAME, DOCKERHUB_TOKEN (if using DockerHub for images)
  - STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET (for billing service)
  - TWILIO_AUTH_TOKEN, ELEVENLABS_API_KEY, OPENAI_API_KEY
- CI note: the `python-tests` job uses `requirements-dev.txt` and runs `pytest` — ensure `pytest` and `pytest-asyncio` are available in the selected Python environment.
- Secure procedures:
  1. Create the secrets in your secrets backend and map them with ExternalSecrets CRs located under `infrastructure/kubernetes/external-secrets/`.
  2. Do not commit plaintext secrets or credentials to git. Use `sops` + KMS to encrypt any values that must live with IaC.
  3. Consider enabling branch protection (require PRs, status checks) and restrict who can push to `main`/`production` branches.

If you'd like, I can create a GitHub repo for this consolidation and add recommended Actions secrets; provide a GitHub PAT (repo + workflow scopes) or an existing remote URL and I will push and open a draft PR.
# Developer Onboarding Guide - Dukat Voice AI SaaS (2026)

This guide provides a comprehensive onboarding path for new developers joining the Dukat Voice AI SaaS team, ensuring they quickly become productive and adhere to enterprise standards.

## 1. Project Overview
- **Monorepo Structure:** Understand the `dukat-voice-saas/` monorepo, its `package.json` for pnpm workspaces, and the use of `lerna`/`turbo` (if applicable for specific packages).
- **Architecture:** Review `docs/architecture.md` for the hybrid edge-cloud, multi-tenant microservices architecture.
- **Tech Stack:** Node.js (TypeScript), Python (FastAPI/ML), PostgreSQL, Redis, Qdrant, LiveKit, Kubernetes, Terraform, ArgoCD.

## 2. Local Development Setup
- **Prerequisites:** Ensure Docker, Node.js 20+, Python 3.12+, pnpm, git, kubectl, helm, terraform are installed.
- **Repository Clone:** `git clone https://github.com/dukat-voice/dukat-voice-saas.git && cd dukat-voice-saas`
- **Dependencies:** `pnpm install` (from monorepo root) and `pip install -r agent/requirements.txt`.
- **Environment Variables:** Copy `.env.example` to `.env.local` and populate critical keys (OpenAI, Twilio, LiveKit).
- **Local Infrastructure:** `docker-compose up -d` (from `docker/docker-compose.yml`) to start Redis, Postgres, etc.
- **Database Migrations:** `cd backend/auth-service && pnpm run migration:run`
- **Starting Services:** `pnpm run dev` (from monorepo root, or `pnpm dev` in specific service directories). For Python services, `python3 agent/agent.py`.

## 3. Coding Standards & Best Practices
- **Code Quality:** Adhere to ESLint (`.eslintrc.json`), Prettier (`.prettierrc`), Python Black/Flake8 (`.flake8`). Use `pnpm lint` before committing.
- **Type Safety:** Use TypeScript aggressively in Node.js services and Python type hints.
- **API Design:** Follow OpenAPI 3.1 standards (`api-specs/openapi/`).
- **Testing:** Write unit, integration, and E2E tests (`tests/`). Aim for high code coverage.
- **Git & CI/CD:** Follow semantic commit messages (Commitizen: `cz commit`). Understand GitHub Actions workflows (`.github/workflows/`).

## 4. Structured Logging (CRITICAL for Enterprise Ops)
- **Purpose:** All log entries must be enriched with contextual information for debugging, auditing, and compliance.
- **Node.js Services:**
    - Import: `const { loggingMiddleware, logger } = require('@dukat/shared/logging/node_winston_config');`
    - Usage: `app.use(loggingMiddleware);` (early in middleware chain).
    - Log Calls: `logger.info('User login success', { userId: req.user.id, ip: req.ip });`
    - **Mandatory Context:** Ensure `X-Tenant-ID` and `X-Call-ID` headers are passed through the request chain. The middleware automatically injects these into logs.
- **Python Services (FastAPI/Agent):**
    - Import: `from backend.shared.logging.python_structlog_config import logger, configure_structlog, tenant_id_var, call_id_var`
    - Initialization: Call `configure_structlog()` once at application startup.
    - Middleware: For FastAPI, use `app.middleware("http")(logging_middleware)`.
    - Log Calls: `logger.info('Agent response generated', text_length=len(response_text), confidence=score, call_id=call_id_var.get(), tenant_id=tenant_id_var.get());`
    - **Mandatory Context:** Headers `X-Tenant-ID` and `X-Call-ID` are used to populate `contextvars` for request-scoped logging.

## 5. Security & Compliance
- **Zero-Trust:** All internal service communication must use mTLS (`backend/auth-service/src/middleware/quantum_auth.ts`).
- **PII Handling:** Be aware of PII scrubbing and data residency requirements (`security/ai-security/pii_scrubber.py`, `databases/postgresql/replication/regional_locality.sql`).
- **AI Safety:** Understand the Prompt Firewall (`security/ai-security/prompt_firewall.py`) and anomaly detection (`agent/security/anomaly_detector.py`).
- **Compliance Checks:** Review relevant compliance checklists (`docs/compliance/`).

## 6. Resources & Support
- **Documentation:** `docs/architecture.md`, `docs/deployment-guide.md`, `docs/runbooks/`.
- **Teams:** Familiarize with Slack channels for support (e.g., #dev-ops, #ai-security).

## Quick Start Commands
```bash
pnpm install
docker-compose up -d # From dukat-voice-saas/docker/
cd backend/auth-service && pnpm run migration:run
pnpm dev # Starts all Node.js services
python3 agent/agent.py # For Python agent
```

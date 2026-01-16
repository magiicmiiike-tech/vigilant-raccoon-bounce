# Deployment Guide (Production-ready)

This document outlines the steps to deploy the consolidated Dukat Voice AI SaaS to production.

Prerequisites

- Terraform remote state (S3) and locking (DynamoDB)
- AWS account with required IAM roles and policies
- ArgoCD installed and configured with access to the repository
- ExternalSecrets configured with secret store (Vault/SSM/KeyVault)

High-level steps

1. Review `infrastructure/terraform` and replace module sources with your org's approved modules.
2. Configure `env/prod.tfvars` with non-sensitive values and ensure secrets are referenced by ExternalSecrets only.
3. Run `terraform plan -var-file=env/prod.tfvars` and `terraform apply` with appropriate approvals.
4. Push Helm charts to your chart repo (or configure ArgoCD to point at this repo) and create ArgoCD `Application` resources for each chart.
5. Configure Prometheus & Alertmanager with the included rules and dashboards in `monitoring/`.
6. Configure SLOs and paging rules (PagerDuty/Slack) for high-severity alerts.

Security & Compliance
- Ensure RBAC least privilege for service accounts (see `infrastructure/kubernetes/rbac-*`)
- Use ExternalSecrets for all runtime secrets, do not store secrets in git
- Run `sre/soc2_audit.sh` and `scripts/compliance/collect_evidence.py` regularly to prepare evidence

Rollout strategy

- Use ArgoCD automated sync with canary releases via a progressive deployment tool (Flagger or Argo Rollouts)
- Start with a single region then enable multi-region with a traffic routing and data replication for stateful services

Notes

- This is a scaffold and must be adjusted to meet your org's security, networking, and compliance policies.

# Terraform infrastructure stubs

This folder contains production-ready Terraform skeletons for multi-region deployment.


- `modules/` - place for reusable modules (vpc, eks, rds, qdrant, iam)
- `env/` - stage-specific var files (prod.tfvars, staging.tfvars)
- `main.tf` - root module referencing modules


Notes:
- This is a scaffold only. Replace module source lines with your org's modules or the registry modules.
- Use remote state (S3 backend with DynamoDB for locking) and MFA for sensitive operations.
- Secrets: never store secrets in tfvars in git; use ExternalSecrets or parameter store.

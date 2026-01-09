# Security Policy

- Secrets MUST NOT be checked into git. Use ExternalSecrets or cloud KMS-backed secret stores.
- All container images must be scanned in CI via Trivy (filesystem/image scan).
- Network policies should restrict egress and ingress to the minimum required.
- Use mTLS for service-to-service communication (Istio/Sanctions).  
- Enforce RBAC for all namespaces; run `sre/soc2_audit.sh` regularly.

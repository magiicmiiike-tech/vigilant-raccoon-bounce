# AWS CloudHSM Integration Guide for Dukat Voice AI SaaS

This document outlines the architecture and implementation steps for integrating AWS CloudHSM with KMS Custom Key Stores, providing FIPS 140-2 Level 3 cryptographic assurance for sensitive keys in the Dukat platform.

## 1. Architectural Overview
- **Objective:** To safeguard critical cryptographic keys (e.g., JWT signing keys, compliance signing keys, Post-Quantum Cryptography (PQC) private keys) within a dedicated Hardware Security Module (HSM).
- **Components:**
    - **AWS CloudHSM:** FIPS 140-2 Level 3 compliant hardware appliance.
    - **AWS KMS Custom Key Store:** A logical key store in KMS backed by CloudHSM, allowing KMS APIs to perform operations using HSM-resident keys.
    - **Dukat Services:** `auth-service` (for PQC handshakes), `compliance-service` (for digital signatures).

## 2. Terraform Provisioning (`infrastructure/terraform/modules/secrets/main.tf`)
- **CloudHSM Cluster:**
    ```terraform
    resource "aws_cloudhsm_v2_cluster" "dukat_hsm" {
      hsm_type     = "hsm1.medium"
      subnet_ids   = var.subnet_ids
      tags = {
        Name = "dukat-voice-hsm-cluster"
        Environment = var.environment
      }
    }
    ```
- **HSM Instances:** Deploys multiple HSM instances for high availability and redundancy.
- **KMS Custom Key Store:**
    ```terraform
    resource "aws_kms_custom_key_store" "dukat_custom_store" {
      cloud_hsm_cluster_id = aws_cloudhsm_v2_cluster.dukat_hsm.id
      key_store_password   = var.key_store_password # Stored securely, e.g., via AWS Secrets Manager
      custom_key_store_name = "dukat-hsm-store-${var.environment}"
    }
    ```
- **HSM-Backed KMS Key:** Creates a KMS key that is backed by the CloudHSM cluster.
    ```terraform
    resource "aws_kms_key" "dukat_master_key" {
      custom_key_store_id = aws_kms_custom_key_store.dukat_custom_store.id
      description         = "HSM-backed master key for ${var.environment} environment"
      key_usage           = "ENCRYPT_DECRYPT"
      policy              = data.aws_iam_policy_document.kms_policy.json
    }
    ```

## 3. Application Integration
- **Post-Quantum Cryptography (PQC) Keys:** The PQC private keys are conceptually managed within this HSM-backed KMS.
    - **Location:** `backend/auth-service/src/middleware/quantum_auth.ts` will call AWS KMS APIs (e.g., `kms.decrypt`) to use the private key for operations without directly exposing it.
- **Compliance Signing Keys:** Similarly, `COMPLIANCE_SIGNING_KEY` (used in `integrations/vertical-specific/financial/compliance-recording/recording.ts` and `agent/utils/compliance_ledger.py`) should be an alias to an HSM-backed KMS key for generating digital signatures.

## 4. Deployment & Management
- **Terraform Workflow:** Provisioning and lifecycle management of the CloudHSM cluster and KMS custom key store are fully automated via Terraform.
- **Key Store Password:** The `key_store_password` must be managed as a highly sensitive secret, preferably injected via a secure mechanism like AWS Secrets Manager (referenced in Terraform variables).
- **Monitoring:** Monitor CloudHSM metrics (CPU utilization, available memory, key usage) via AWS CloudWatch and integrate with Prometheus/Grafana.
- **Auditing:** All key usage and administrative actions are logged to AWS CloudTrail, providing an immutable audit trail for compliance.

## 5. Compliance & Security Benefits
- **FIPS 140-2 Level 3:** Meets stringent cryptographic module validation standards required by government and financial sectors.
- **Enhanced Key Protection:** Keys never leave the HSM boundary, providing robust protection against theft and unauthorized use.
- **Quantum-Safe Readiness:** Secures PQC private keys within hardware, providing a strong foundation for post-quantum security.
- **Non-Repudiation:** Ensures digital signatures for compliance records are generated with maximum integrity.

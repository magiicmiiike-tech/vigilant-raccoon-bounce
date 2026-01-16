# infrastructure/terraform/modules/tenant-resources/main.tf
# This module defines tenant-specific resources that would be provisioned by Terraform

variable "tenant_id" {
  description = "The ID of the tenant"
  type        = string
}

variable "region" {
  description = "AWS region for tenant resources"
  type        = string
}

variable "compliance_level" {
  description = "Compliance level for the tenant (e.g., HIPAA, GDPR)"
  type        = string
  default     = "standard"
}

# Example: Create a Qdrant collection for the tenant
# resource "qdrant_collection" "tenant_kb" {
#   name = "tenant_${var.tenant_id}_kb"
#   vectors_config = {
#     size     = 1536
#     distance = "Cosine"
#   }
# }

# Example: Create an S3 bucket for tenant-specific call recordings
# resource "aws_s3_bucket" "tenant_call_recordings" {
#   bucket = "dukat-call-recordings-${var.tenant_id}-${var.region}"
#   acl    = "private"
#   versioning {
#     enabled = true
#   }
#   server_side_encryption_configuration {
#     rule {
#       apply_server_side_encryption_by_default {
#         kms_master_key_id = var.hsm_kms_key_arn # Encrypt with HSM-backed key
#         sse_algorithm     = "aws:kms"
#       }
#     }
#   }
#   # Apply compliance-specific policies
#   # ...
# }

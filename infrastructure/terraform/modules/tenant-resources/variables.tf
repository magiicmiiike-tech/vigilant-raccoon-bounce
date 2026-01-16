# infrastructure/terraform/modules/tenant-resources/variables.tf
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

# variable "hsm_kms_key_arn" {
#   description = "ARN of the HSM-backed KMS key for encryption"
#   type        = string
# }

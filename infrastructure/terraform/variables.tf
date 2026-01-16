variable "region" {
  type    = string
  default = "us-east-1"
}

variable "project_name" {
  type    = string
  default = "dukat-voice"
}

variable "environment" {
  type        = string
  description = "dev, staging, or production"
}

variable "vpc_cidr" {
  type    = string
  default = "10.0.0.0/16"
}

variable "gpu_node_min" {
  type    = number
  default = 2
}

variable "gpu_node_max" {
  type    = number
  default = 20
}

variable "enable_multi_region" {
  type    = bool
  default = false
}

variable "aws_region" {
  description = "The AWS region to deploy to."
  type        = string
  default     = "us-east-1"
}

variable "ecs_cluster_name" {
  description = "The name of the ECS cluster."
  type        = string
  default     = "dukat-voice-ai"
}

variable "ecs_service_name" {
  description = "The name of the ECS service."
  type        = string
  default     = "dukat-voice-ai-service"
}

variable "docker_image" {
  description = "The Docker image to deploy."
  type        = string
}

variable "container_port" {
  description = "The port the container listens on."
  type        = number
  default     = 3000
}

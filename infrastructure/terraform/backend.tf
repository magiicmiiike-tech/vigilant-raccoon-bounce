terraform {
  # Configure the S3 backend for remote state storage.
  # This allows for team collaboration and keeps the state of your infrastructure safe.
  backend "s3" {
    bucket         = "dukat-voice-global-terraform-state"
    key            = "dukat-voice-ai/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "dukat-terraform-locks"
    encrypt        = true
  }
}

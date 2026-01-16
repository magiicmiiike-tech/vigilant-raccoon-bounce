# Deployment Guide for Dukat-Voice-SaaS

This deployment guide provides comprehensive instructions for deploying the Dukat-Voice-SaaS platform.

## 1. Infrastructure Provisioning with Terraform
Terraform manages IaC for clouds, K8s, DBs, etc. Located in `infrastructure/terraform/`.

## 2. Configuration with Ansible
Ansible handles server provisioning, app deployment, security. Located in `infrastructure/ansible/`.

## 3. Kubernetes Deployment
K8s for container orchestration. Use Helm for charts. Located in `infrastructure/kubernetes/`.

## 4. Docker Configurations
Build images with `docker/build-all.sh`.

## 5. CI/CD Pipelines
Using GitHub Actions in `.github/workflows/`.

## 6. Telephony and Emergency Setup
SBC Config: `telephony/sbc/kamailio/kamailio.cfg`.

## 7. Monitoring and Backup
Prometheus and S3-based backups.

## 8. Scaling and Failover
HPA, Multi-region Kafka sync, Route53 failover.

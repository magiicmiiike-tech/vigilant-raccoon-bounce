# Dukat Voice AI SaaS - Architectural Whitepaper

## 1. Design Principles

- **Sub-500ms E2E Latency**: Achieved via edge neural VAD and token-streaming TTS.
- **Tenant Sovereignty**: Data isolation enforced at RLS (DB) and Namespace (K8s) levels.
- **Compliance First**: HIPAA/GDPR auditing via immutable event logging.
- **Knowledge Management**: Versioned RAG knowledge base for historical accuracy and legal traceability.

## 2. Infrastructure

Deployed on **AWS EKS** across 3 geo-distributed regions using **Terraform**.

- **Service Mesh**: Istio for mTLS and internal circuit breaking.
- **Backpressure**: Redis-backed queues for audio stream overflow handling.

## 3. Security

- **Prompt Firewall**: Multi-layered validation against jailbreaks.
- **Voice Biometrics**: Real-time spoofing detection on audio streams.

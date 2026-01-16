# Canary Deployment Strategy

- Release to 5-10% users first.
- Monitor metrics (latency, errors).
- Gradually increase to 100%.
- Auto-rollback on thresholds.
Tools: Istio, ArgoCD.
Ideal for AI model updates (shadow traffic for comparison).

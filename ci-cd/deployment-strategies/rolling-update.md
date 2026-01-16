# Rolling Update Strategy

- Update pods one-by-one.
- Max unavailable: 10%.
- Max surge: 25%.
- Readiness probes for zero-downtime.
Tools: Kubernetes native, Helm.
Use for non-critical services like analytics.

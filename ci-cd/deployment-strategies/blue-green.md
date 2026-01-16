# Blue-Green Deployment Strategy

- **Blue**: Current production.
- **Green**: New version.
Steps:
1. Deploy green in parallel.
2. Test green in isolation.
3. Switch traffic (Route53 / Ingress).
4. Monitor for 1h.
5. Rollback if issues (switch back).
Tools: ArgoCD Rollouts, Helm.
Use for critical services like telephony/emergency.

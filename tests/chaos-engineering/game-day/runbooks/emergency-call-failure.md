# Game Day: E911 Failure Scenario

## Setup
- Inject: Chaos Mesh pod-kill on emergency-deployment.
- Data: Simulate 100 calls, 20% fail to secondary region.

## Execution
1. Trigger: kubectl apply -f pod-chaos.yaml
2. Monitor: Grafana "emergency-services-monitoring.json" for failover.
3. Validate: 99% calls route via Route53 to eu-west-1.
4. Teardown: kubectl delete -f pod-chaos.yaml

## Chaos Data
- MTTR: 45s
- Affected: 5/100 calls (shadow traffic tested backup)
- Lessons: Update TTL to 10s for faster DNS failover.
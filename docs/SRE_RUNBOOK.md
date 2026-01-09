# SRE Runbook (High-level)

## Alerts

- HighAgentErrorRate (severity: page)
  - Immediate actions: Check pod logs (`kubectl logs -n agent -l app=agent`), check recent deployments, roll back if needed.
  - Escalation: page on-call PagerDuty team.

- HighAgentLatency (severity: ticket)
  - Immediate actions: Inspect Prometheus p95 latency graphs, check resource pressure (CPU/memory), scale replicas.


## Incident steps

1. Triage - gather logs, check affected tenants, determine blast radius.
2. Mitigate - scale up replicas, restart failing pods, rollback recent changes.
3. Postmortem - fill template and store evidence via `scripts/compliance/collect_evidence.py`.

## On-call runbook snippets

- Restart agent pods: `kubectl rollout restart deployment agent -n agent`
- Drain node: `kubectl drain <node> --ignore-daemonsets --delete-local-data`
- Run smoke tests: `make test-integration`

## Paging & Alerts

- Configure Alertmanager to route 'page' severity to PagerDuty and 'ticket' severity to Slack channel.
- Use runbooks to document runbook owner for each alert.

1. Triage - gather logs, check affected tenants, determine blast radius.
2. Mitigate - scale up replicas, restart failing pods, rollback recent changes.
3. Postmortem - fill template and store evidence via `scripts/compliance/collect_evidence.py`.

## On-call runbook snippets
- Restart agent pods: `kubectl rollout restart deployment agent -n agent`
- Drain node: `kubectl drain <node> --ignore-daemonsets --delete-local-data`
- Run smoke tests: `make test-integration`

## Paging & Alerts
- Configure Alertmanager to route 'page' severity to PagerDuty and 'ticket' severity to Slack channel.
- Use runbooks to document runbook owner for each alert.

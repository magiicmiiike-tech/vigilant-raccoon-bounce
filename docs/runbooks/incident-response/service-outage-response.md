# Service Outage Response Runbook

## Overview
For failures like LLM outage or high load. Expectations: MTTR <5min, RTO 1min, RPO 5s.

## Detection
- Alert: Prometheus rule if latency >500ms or error_rate >1%.
- Data: OTEL spans show >200ms LLM inference.

## Response Steps
1. Check Grafana: "system-overview.json" for spikes.
2. Isolate: Istio circuit breaker trips (timeout 500ms, retry 2).
3. Fallback: Switch to rule-based FSM agent (deterministic, no LLM).
4. Escalate: If >500ms, HITL via Twilio SIP transfer.
5. Notify: Slack/email via AlertManager.

## Failure Data
- Historical Incidents: 2025-12-01 LLM outage, resolved in 3min via fallback.
- Metrics: Error rate 0.5%, affected calls 500/10k.
- Kill-Switch: kubectl exec -it orchestrator-pod -- /bin/sh -c "kill-switch --component=llm"

## Test Script: `/scripts/health_check.sh` (Integrated)
#!/bin/bash
HEALTH=$(curl -s http://localhost:8080/health)
if [[ $HEALTH != "OK" ]]; then
  echo "Failure detected. Triggering fallback."
  kubectl apply -f fallback-rule-based.yaml  # Apply deterministic agent
  exit 1
fi
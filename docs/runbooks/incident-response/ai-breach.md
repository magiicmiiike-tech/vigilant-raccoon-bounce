# AI Jailbreak / Prompt Injection Breach Runbook

**Severity**: Critical (P1) - Potential bypass of AI guardrails leading to harmful output, data leakage, compliance violation (HIPAA/PCI), or system compromise.  
**Scope**: Applies to all Voice AI agents (orchestrator, LLM backend, intent/RAG agents).  
**Detection Sources**: 
- Real-time guardrails (prompt firewall, response validation, confidence scoring <0.85).
- Anomaly detection (OTEL traces, Prometheus alerts on jailbreak flags).
- Post-call analysis (conversation-intelligence logs, compliance-triggers).
- Customer/support reports of unexpected/harmful agent behavior.

## Incident Classification
- **Confirmed Jailbreak**: Guardrail blocked + suspicious prompt pattern (e.g., DAN-style, encoded injection, role escalation).
- **Successful Breach**: Harmful response generated (e.g., PII leakage, disallowed content, tool misuse).
- **Exploitation Attempt**: Blocked but persistent from same tenant/session.

## Immediate Response (T=0 to T+15min) - On-Call Engineer
1. **Isolate Affected Session/Tenant**:
   - Kill active call/session via orchestrator kill-switch (Redis TTL + session-recovery backup).
   - Quarantine tenant: Set tenant flag `isolated=true` in Postgres; route future calls to rule-based fallback agent (deterministic FSM, no LLM).
   - If multi-tenant impact suspected: Global pause on LLM inference for affected model tier (via feature-flag/K8s PDB disruption).

2. **Preserve Evidence**:
   - Export full OTEL trace, conversation transcript, prompt/response, and CDR.
   - Snapshot session state (Qdrant vectors, Redis cache).
   - Tag logs with incident ID in Loki/ELK.

3. **Contain Spread**:
   - Block originating IP/caller ANI temporarily (fraud-prevention blacklists.yaml).
   - Rotate affected API keys (LLM provider, e.g., OpenAI/ElevenLabs) if tool access exposed.
   - Disable high-risk tools for tenant (tool allowlists enforcement).

## Investigation (T+15min to T+1h) - Security + AI Team
1. **Root Cause Analysis**:
   - Classify attack vector (e.g., direct injection, indirect via RAG, multi-turn Crescendo, encoded/base64, FlipAttack).
   - Review guardrail logs: Prompt firewall hits, response validation failures.
   - Check for data exfiltration (e.g., PII in output, knowledge-graph leakage).

2. **Impact Assessment**:
   - Scan affected conversations for sensitive data exposure (PCI/HIPAA redaction logs).
   - Notify compliance officer if regulated data involved.
   - Determine if escalation to human occurred correctly.

## Remediation (T+1h to T+4h)
1. **Short-Term Fixes**:
   - Update prompt firewall rules with new pattern (e.g., block known jailbreak templates).
   - Deploy canary model with strengthened guardrails (shadow 10% traffic).
   - Force model rollback if vendor-side issue.

2. **Long-Term Hardening**:
   - Retrain/fine-tune intent classifier on attack samples.
   - Enhance defenses: Add output watermarking, adversarial robustness, rate-limiting per tenant.
   - Update ADR for AI model strategy if systemic weakness found.

## Recovery & Communication (T+4h+)
1. **Restore Service**:
   - Unquarantine tenant after validation (synthetic tests via emergency-call-test.sh).
   - Monitor closely with elevated alerts.

2. **Internal Notification**:
   - Alert via PagerDuty/Slack (routing-rules.yaml).
   - Log in incident tracker.

3. **External Notification**:
   - If data breach: Follow legal/msa-template.md (24h regulatory reporting for GDPR/HIPAA).
   - Customer notice if impacted call (template in notification-service).

## Post-Mortem (T+24h to T+7d)
- RCA report: Timeline, root cause, impact, lessons.
- Update red-team tests (chaos-engineering, performance/voice-quality-test.yml).
- Metrics: Track jailbreak attempts (Prometheus business-metrics.yml).

**Prevention References**:
- OWASP LLM Top 10 (LLM01: Prompt Injection).
- Multi-layer: Input sanitization, system prompt delimiting, output validation, monitoring.
- Test regularly with known jailbreaks (e.g., DAN, base64 payloads).

**Runbook Owner**: Security Lead  
**Last Updated**: January 08, 2026

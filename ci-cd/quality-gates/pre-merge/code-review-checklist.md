# Pre-Merge Code Review Checklist

1. **Functionality**: Does the code work as intended? Tested locally?
2. **Security**: No secrets committed? Vuln scans passed?
3. **Compliance**: HIPAA/PCI checks for sensitive data? Telecom regs followed?
4. **Performance**: Latency budgets met? No regressions?
5. **Documentation**: Updated docs/ADR? Inline comments?
6. **Tests**: Unit/Integration/E2E coverage >90%?
7. **AI Safety**: Guardrails for LLM prompts? Confidence scoring?
Approvers: At least 2 (1 dev, 1 security/compliance)

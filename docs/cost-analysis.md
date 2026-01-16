# Dukat Voice AI SaaS - Cost Analysis (2026)

## 1. Per-Call Unit Economics (Target: $0.01 / 5-min call)
| Component | Provider | Cost (Est) |
| :--- | :--- | :--- |
| **Inference (LLM)** | GPT-4o-mini | $0.003 |
| **Voice (TTS)** | ElevenLabs Turbo | $0.004 |
| **Telephony** | Twilio / SIP | $0.002 |
| **Compute/Storage** | AWS EKS/Qdrant | $0.001 |
| **Total** | | **$0.010** |

## 2. Optimization Strategies
- **Semantic Caching:** Reduces LLM costs by 65% via GPTCache.
- **Model Tiering:** Routes simple queries to 'mini' models.
- **GPU Spot Instances:** Slashes EKS compute costs by 70-90% for non-critical workloads.

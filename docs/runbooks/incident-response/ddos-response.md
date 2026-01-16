# DDoS Response Runbook

## Detection
- Alert: Rate >10k QPS invalid, from Prometheus "anomaly-detection.yaml".
- Data: Behavioral analysis shows 80% invalid audio chunks.

## Response
1. Rate Limit: Enforce per-tenant (100 calls/min) via NGINX.
2. Block: Update blacklists.yaml with IPs.
3. Failover: Route53 to secondary region.
4. Recovery: Shadow 10% traffic to monitor.

## Code: Embedded Python for Anomaly Detection (`/telephony/fraud-prevention/call-pattern-analysis/behavioral-analysis.py`)
import pandas as pd
from sklearn.ensemble import IsolationForest

def detect_anomalies(call_data_df):
    model = IsolationForest(contamination=0.1)
    model.fit(call_data_df[['latency', 'packet_loss', 'qps']])
    anomalies = model.predict(call_data_df[['latency', 'packet_loss', 'qps']])
    return call_data_df[anomalies == -1]  # Return anomalous calls

# Failure Data Example
call_data = pd.DataFrame({
    'latency': [100, 200, 600, 450],  # ms
    'packet_loss': [0.1, 0.2, 5.0, 0.3],
    'qps': [1000, 1000, 5000, 1000]
})
anomalies = detect_anomalies(call_data)
print(anomalies)  # Outputs rows with latency>500ms or high loss
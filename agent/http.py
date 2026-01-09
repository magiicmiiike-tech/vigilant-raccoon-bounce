"""
Simple FastAPI app exposing health and metrics for the agent service.
Used by Kubernetes readiness/liveness and Prometheus scraping.
"""
from fastapi import FastAPI
from prometheus_client import Counter, generate_latest, CONTENT_TYPE_LATEST
from prometheus_client import start_http_server

app = FastAPI()

requests_counter = Counter("agent_requests_total", "Total requests to the agent HTTP API")

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/ready")
def ready():
    # Simple readiness probe - in production check internal state
    return {"ready": True}

@app.get("/metrics")
def metrics():
    # Return Prometheus metrics
    return generate_latest()

if __name__ == "__main__":
    # Start Prometheus metrics server (separate port) for local runs
    start_http_server(8001)
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

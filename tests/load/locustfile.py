import time
from locust import HttpUser, task, between
from locust.contrib.fasthttp import FastHttpUser

class VoiceAIUser(FastHttpUser):
    wait_times = between(1, 5)  # Simulate real user think time

    def on_start(self):
        # Authenticate and get JWT for tenant isolation
        self.client.post("/api/auth/login", json={"username": "testuser", "password": "securepass"})
        self.headers = {"Authorization": "Bearer fake-jwt-token"}

    @task(3)  # Weight for inbound call simulation
    def simulate_inbound_call(self):
        # Simulate WebRTC/SIP inbound call flow
        response = self.client.post("/api/voice/call/inbound", 
                                    json={"caller_id": "1234567890", "tenant_id": "tenant-1", "audio_stream": "base64-encoded-audio-chunk"},
                                    headers=self.headers)
        if response.status_code == 200:
            # Follow up with streaming response simulation
            for _ in range(5):  # Simulate 5 chunks of conversation
                self.client.post("/api/voice/stream/response", json={"chunk_id": time.time()}, headers=self.headers)
                time.sleep(0.1)  # <100ms per chunk

    @task(2)  # Weight for emergency call test under load
    def simulate_emergency_call(self):
        self.client.post("/api/emergency/e911", 
                         json={"location": "Buffalo, NY", "caller_id": "911-test", "audio": "emergency-audio"},
                         headers=self.headers)

    @task(1)  # Weight for analytics query under load
    def query_analytics(self):
        self.client.get("/api/analytics/call-metrics?tenant_id=tenant-1&date_range=last_24h", headers=self.headers)
import http from 'k6/http';
import { sleep, check } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 1000 },  // Ramp to 1k users
    { duration: '5m', target: 10000 }, // Hold at 10k for 5min (simulate peak load)
    { duration: '1m', target: 0 },     // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],  // 95% requests <500ms
    http_req_failed: ['rate<0.001'],   // Error rate <0.1%
  },
};

export default function () {
  const headers = { 'Authorization': 'Bearer fake-jwt-token' };

  // Simulate full call flow: Inbound -> ASR -> LLM -> TTS
  let res = http.post('https://api.dukat-voice.com/api/voice/call/inbound', JSON.stringify({
    caller_id: '1234567890',
    tenant_id: 'tenant-1',
    audio_chunk: 'base64-audio-data',  // Simulated 10s audio
  }), { headers });

  check(res, { 'Inbound call success': (r) => r.status === 200 });

  // Stream simulation: 5 chunks
  for (let i = 0; i < 5; i++) {
    http.post('https://api.dukat-voice.com/api/voice/stream/chunk', JSON.stringify({ chunk: i }), { headers });
    sleep(0.1);  // <100ms per chunk
  }

  // Emergency failover simulation under load
  if (Math.random() < 0.05) {  // 5% trigger E911
    http.post('https://api.dukat-voice.com/api/emergency/e911', JSON.stringify({ location: 'Buffalo, NY' }), { headers });
  }

  sleep(1);  // User think time
}
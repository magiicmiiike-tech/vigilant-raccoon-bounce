import requests
import time

def test_retry(url, max_retries=2):
    for attempt in range(max_retries + 1):
        try:
            response = requests.get(url, timeout=5)
            if response.status_code == 200:
                return response.json()
        except requests.exceptions.RequestException as e:
            if attempt == max_retries:
                raise e  # Final failure, trigger HITL
            time.sleep(2 ** attempt)  # Exponential backoff
    raise Exception("Max retries exceeded")

# Chaos Test Data
urls = ["http://agent-service/voice/call"] * 10  # 10 calls
failures = 0
for url in urls:
    try:
        test_retry(url)
    except:
        failures += 1
print(f"Failure rate: {failures / 10 * 100}%")  # Expect <10% with retries
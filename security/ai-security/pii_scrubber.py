import re
from typing import List

class PIIScrubber:
    """Enterprise-grade PII scrubbing for logs and model training data."""
    def __init__(self):
        self.patterns = {
            "EMAIL": r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b",
            "PHONE": r"\b\+?\d{1,3}[-.\s]?\(?\d{1,3}\)?[-.\s]?\d{3,4}[-.\s]?\d{4}\b",
            "SSN": r"\b\d{3}-\d{2}-\d{4}\b",
            "CREDIT_CARD": r"\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b"
        }

    def scrub(self, text: str) -> str:
        scrubbed = text
        for label, pattern in self.patterns.items():
            scrubbed = re.sub(pattern, f"[REDACTED_{label}]", scrubbed)
        return scrubbed

if __name__ == '__main__':
    scrubber = PIIScrubber()
    test_text = "Contact me at admin@dukat.io or 555-010-9999. My card is 1234-5678-9012-3456."
    print(f"Original: {test_text}")
    print(f"Scrubbed: {scrubber.scrub(test_text)}")
class RealTimeAnomalyDetector:
    def __init__(self, config=None):
        self.config = config or {}

    async def detect_voice_spoofing(self, data):
        class R:
            is_anomaly = False
            reason = None
            confidence = 0.0
        return R()

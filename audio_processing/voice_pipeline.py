class VoicePipeline:
    def __init__(self, config=None):
        self.config = config or {}

    async def process_stream(self, audio_frame):
        # Yield a fake response chunk for testing
        yield {"chunk": "ok"}

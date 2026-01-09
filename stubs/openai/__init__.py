from typing import Any

class AsyncOpenAI:
    def __init__(self, api_key: str = "") -> None:
        self.api_key = api_key

    async def chat(self, *args: Any, **kwargs: Any) -> Any:
        """Minimal async chat stub."""
        return {}

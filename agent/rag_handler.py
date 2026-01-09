class RAGHandler:
    def __init__(self, config=None):
        self.config = config or {}

    async def get_relevant_context(self, tenant_id, query):
        return []

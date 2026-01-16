import asyncio
import os
import uuid
from datetime import datetime
from typing import Dict, Any
import logging

# Assuming rag_handler.py is importable via PYTHONPATH
from agent.rag_handler import RAGHandler
from backend.shared.logging.python_structlog_config import logger, configure_structlog

configure_structlog()

async def upload_document_to_rag(tenant_id: str, file_path: str, metadata: Dict[str, Any]):
    rag_handler = RAGHandler({
        "qdrant_url": os.environ.get("QDRANT_URL", "http://localhost:6333"),
        "openai_key": os.environ.get("OPENAI_API_KEY"),
    })
    
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    doc_id = str(uuid.uuid4())
    current_timestamp_ms = int(datetime.now().timestamp() * 1000)

    # Ingest with current timestamp as version
    await rag_handler.ingest_document(tenant_id, doc_id, content, metadata, version=current_timestamp_ms)
    logger.info("Document ingested successfully", tenant_id=tenant_id, doc_id=doc_id, file_path=file_path, version=current_timestamp_ms)

async def main():
    tenant_id = os.environ.get("RAG_UPLOAD_TENANT_ID", "default-tenant-id")
    folder_path = os.environ.get("RAG_UPLOAD_FOLDER", "./knowledge_base_docs")

    if not os.path.exists(folder_path):
        logger.error("Knowledge base folder not found", folder_path=folder_path)
        return

    for filename in os.listdir(folder_path):
        if filename.endswith(".txt") or filename.endswith(".md") or filename.endswith(".pdf"): # Add PDF processing logic in production
            file_path = os.path.join(folder_path, filename)
            # Example metadata
            metadata = {"source": filename, "status": "active", "author": "Dukat"}
            await upload_document_to_rag(tenant_id, file_path, metadata)

if __name__ == "__main__":
    # Set dummy environment variables for local testing
    if os.environ.get("OPENAI_API_KEY") is None:
        os.environ["OPENAI_API_KEY"] = "sk-dummy"
    if os.environ.get("QDRANT_URL") is None:
        os.environ["QDRANT_URL"] = "http://localhost:6333"

    asyncio.run(main())

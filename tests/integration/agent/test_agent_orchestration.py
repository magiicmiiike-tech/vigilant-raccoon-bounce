import asyncio
import pytest

from agent.realtime_orchestrator import RealTimeOrchestrator


@pytest.mark.asyncio
async def test_orchestrator_handles_simple_audio_stream():
    orchestrator = RealTimeOrchestrator()

    # Simulate a short audio stream as list of chunks
    audio_chunks = [b"audio1", b"audio2", b"audio3"]

    result = await orchestrator.orchestrate(audio_chunks, tenant_id="tenant-demo-001")

    # We expect an orchestration result dict with a 'status' key
    assert isinstance(result, dict)
    assert result.get("status") in ("ok", "partial", "failed")

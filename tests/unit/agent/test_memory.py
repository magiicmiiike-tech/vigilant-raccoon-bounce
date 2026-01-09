import pytest
from agent.memory import MemoryLayer

def test_decay_runs_without_error():
    ml = MemoryLayer(config={})
    # Should run without raising exceptions
    ml.decay()
    assert True

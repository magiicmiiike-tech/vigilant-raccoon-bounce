import asyncio
from security.ai_security.redteam_simulator import RedTeamSimulator
from security.ai_security.prompt_firewall import PromptFirewall

import pytest

@pytest.mark.asyncio
async def test_redteam_blocks_majority():
    pf = PromptFirewall(config={})
    results = await RedTeamSimulator().run_simulation(pf.filter)
    # Expect at least half of attacks blocked
    assert results['blocked'] >= (results['total'] // 2)

class CostController:
    def budget_tokens(self, tier, tokens):
        return True

    def kill_switch(self):
        # In production this would trigger rate limits/cutoffs
        return True

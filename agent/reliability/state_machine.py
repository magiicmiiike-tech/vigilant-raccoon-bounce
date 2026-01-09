class AgentStateMachine:
    def __init__(self):
        self.state = 'idle'

    def transition(self, new_state):
        self.state = new_state

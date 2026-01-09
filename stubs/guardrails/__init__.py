class Guard:
    def __init__(self, *args, **kwargs):
        pass

class CheckResult:
    def __init__(self, ok=True, details=None):
        self.ok = ok
        self.details = details or {}

class FastAPI:
    def __init__(self, *args, **kwargs):
        pass

class HTTPException(Exception):
    def __init__(self, status_code: int = 500, detail: str = ""):
        super().__init__(detail)
        self.status_code = status_code
        self.detail = detail

class Request:
    pass

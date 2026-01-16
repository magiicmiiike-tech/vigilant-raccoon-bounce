import structlog
import sys
import os
import logging
from contextvars import ContextVar
from fastapi import Request

# --- Context Variables for Request-Scoped Data ---
tenant_id_var: ContextVar[str] = ContextVar("tenant_id", default="")
call_id_var: ContextVar[str] = ContextVar("call_id", default="")

# --- Structured Logging Configuration (structlog) ---
def configure_structlog():
    logging.basicConfig(level=os.environ.get("LOG_LEVEL", "INFO"), stream=sys.stdout)
    
    structlog.configure(
        processors=[
            structlog.stdlib.filter_by_level,
            structlog.stdlib.add_logger_name,
            structlog.stdlib.add_log_level,
            # Add context from contextvars (request-scoped)
            structlog.processors.JSONRenderer(), # Renders logs as JSON
        ],
        context_class=structlog.threadlocal.wrap_dict(dict), # For old Python versions
        logger_factory=structlog.stdlib.LoggerFactory(),
        wrapper_class=structlog.stdlib.BoundLogger,
        cache_logger_on_first_use=True,
    )

# --- FastAPI Middleware for Context Injection ---
async def logging_middleware(request: Request, call_next):
    # Bind context variables from request headers
    tenant_id = request.headers.get("X-Tenant-ID", "unknown")
    call_id = request.headers.get("X-Call-ID", "unknown")
    
    token_tenant_id = tenant_id_var.set(tenant_id)
    token_call_id = call_id_var.set(call_id)
    
    # Use bind_contextvars for structlog to pick up context
    with structlog.contextvars.bound_contextvars(tenant_id=tenant_id, call_id=call_id):
        response = await call_next(request)

    # Reset context variables
    tenant_id_var.reset(token_tenant_id)
    call_id_var.reset(token_call_id)
    return response

# Initialize structlog when this module is imported
configure_structlog()

# Export a logger instance for convenience
logger = structlog.get_logger()

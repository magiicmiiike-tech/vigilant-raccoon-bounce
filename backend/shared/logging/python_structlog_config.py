import structlog

def configure_structlog():
    structlog.configure(processors=[])

logger = structlog.get_logger()
tenant_id_var = 'tenant'
call_id_var = 'call'

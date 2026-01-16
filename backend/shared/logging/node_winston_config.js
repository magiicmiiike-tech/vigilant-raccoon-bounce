// backend/shared/logging/node_winston_config.js
const winston = require('winston');
const { AsyncLocalStorage } = require('async_hooks');

// AsyncLocalStorage to maintain request context (tenantId, callId)
const asyncLocalStorage = new AsyncLocalStorage();

// Custom format to inject context from AsyncLocalStorage
const jsonFormatWithContext = winston.format.printf(info => {
  const store = asyncLocalStorage.getStore();
  const context = {};
  if (store) {
    context.tenant_id = store.tenant_id;
    context.call_id = store.call_id;
  }
  const logEntry = { ...info, ...context };
  return JSON.stringify(logEntry);
});

// Create Winston Logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'ISO8601' }),
    // winston.format.json() // Use custom JSON formatter instead
    jsonFormatWithContext
  ),
  transports: [new winston.transports.Console()],
});

// Middleware to inject context into AsyncLocalStorage
function loggingMiddleware(req, res, next) {
  const tenant_id = req.headers['x-tenant-id'] || 'unknown';
  const call_id = req.headers['x-call-id'] || 'unknown';
  // Run the rest of the request handling within the context of these variables
  asyncLocalStorage.run({ tenant_id, call_id }, () => next());
}

module.exports = { logger, loggingMiddleware };

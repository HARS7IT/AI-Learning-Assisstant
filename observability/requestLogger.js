const logger = require("../utils/logger");
const { recordRequest } = require("./metrics");

function requestLogger(req, res, next) {
  const start = Date.now();

  // Create child logger with request context
  req.log = logger.child({
    requestId: req.id,
    method: req.method,
    path: req.originalUrl,
    userId: req.user?.id || null
  });

  res.on("finish", () => {
  const duration = Date.now() - start;
  const isSlow = duration > 500;

  const logPayload = {
    statusCode: res.statusCode,
    duration
  };

  recordRequest(duration, isSlow);

  if (isSlow) {
    req.log.warn(logPayload, "Slow request");
  } else {
    req.log.info(logPayload, "Request completed");
  }
});

  next();
}

module.exports = requestLogger;
const { randomUUID } = require("crypto");

function requestIdMiddleware(req, res, next) {
  const requestId = randomUUID();

  req.id = requestId;
  res.setHeader("X-Request-Id", requestId);

  next();
}

module.exports = requestIdMiddleware;
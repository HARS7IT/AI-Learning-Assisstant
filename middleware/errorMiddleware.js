const { recordError } = require("../observability/metrics");

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  recordError();

  // Use request-scoped logger if available
  if (req.log) {
    req.log.error(
      {
        statusCode,
        errorMessage: message,
        stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
      },
      "Unhandled error"
    );
  } else {
    console.error(err);
  }

  res.status(statusCode).json({
    message,
    requestId: req.id || null,
  });
};

module.exports = errorHandler;
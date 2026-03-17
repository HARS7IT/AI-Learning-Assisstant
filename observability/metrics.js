const metrics = {
  totalRequests: 0,
  totalErrors: 0,
  slowRequests: 0,
  totalResponseTime: 0,
  aiGenerations: 0,
};

function recordRequest(duration, isSlow) {
  metrics.totalRequests++;
  metrics.totalResponseTime += duration;
  if (isSlow) metrics.slowRequests++;
}

function recordError() {
  metrics.totalErrors++;
}

function recordAIGeneration() {
  metrics.aiGenerations++;
}

function getMetrics() {
  return {
    ...metrics,
    averageResponseTime:
      metrics.totalRequests > 0
        ? metrics.totalResponseTime / metrics.totalRequests
        : 0,
  };
}

module.exports = {
  recordRequest,
  recordError,
  recordAIGeneration,
  getMetrics,
};
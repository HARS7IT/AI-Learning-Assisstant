const pool = require("../config/db");

async function healthCheck(req, res) {
  const uptime = process.uptime();
  const memoryUsage = process.memoryUsage();

  let dbStatus = "unknown";

  try {
    await pool.query("SELECT 1");
    dbStatus = "connected";
  } catch (error) {
    dbStatus = "disconnected";
  }

  const statusCode = dbStatus === "connected" ? 200 : 503;

res.status(statusCode).json({
  status: dbStatus === "connected" ? "ok" : "degraded",
  uptime,
  timestamp: Date.now(),
  memory: {
    rss: memoryUsage.rss,
    heapUsed: memoryUsage.heapUsed,
    heapTotal: memoryUsage.heapTotal,
  },
  database: dbStatus,
  requestId: req.id,
});
}

module.exports = healthCheck;
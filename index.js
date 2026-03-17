require("dotenv").config();

const express = require('express');
const cors = require('cors');
const errorHandler = require("./middleware/errorMiddleware");
const logger = require("./utils/logger");
const healthCheck = require("./observability/health");

const app = express();

app.use(cors());
app.use(express.json());

const requestIdMiddleware = require("./observability/requestId");
const requestLogger = require("./observability/requestLogger");

app.use(requestIdMiddleware);
app.use(requestLogger);

const { getMetrics } = require("./observability/metrics");

app.get("/metrics", (req, res) => {
  res.json({
    ...getMetrics(),
    requestId: req.id,
  });
});

app.get("/health", healthCheck);

app.get('/', (req, res) => {
  res.json({ message: "Backend is working 🚀" });
});

app.get("/test-error", (req, res) => {
  throw new Error("Forced test error");
});

app.use(errorHandler);

app.listen(5000, () => {
  logger.info("Server running on port 5000");
});

const pool = require("./config/db.js");

pool.query("SELECT NOW()", (err, res) => {
  if (err) {
    logger.error({ err }, "DB connection failed");
  } else {
    logger.info({ dbTime: res.rows }, "DB connected successfully");
  }
});

const authRoutes = require("./routes/auth.js");

app.use("/api/auth", authRoutes);

const jwt = require("jsonwebtoken");

const authMiddleware = require("./middleware/authMiddleware");

app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({
    message: "Protected route accessed",
    user: req.user
  });
});

const aiRoutes = require("./routes/ai");

app.use("/api/ai", aiRoutes);

app.get("/", (req, res) => {
  res.send("Server is running 🚀");
});
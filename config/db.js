const { Pool } = require("pg");
const logger = require("../utils/logger");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "ai_learning",
  password: process.env.DB_PASSWORD,
  port: 5432,
});

pool.query("SELECT NOW()", (err, res) => {
  if (err) {
    logger.error({ err }, "DB connection error");
  } else {
    logger.info({ time: res.rows[0].now }, "DB connected at startup");
  }
});

module.exports = pool;
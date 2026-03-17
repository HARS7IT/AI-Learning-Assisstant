const pool = require("../config/db");
const { generateLearningContent } = require("../services/aiService");
const { recordAIGeneration } = require("../observability/metrics");
const createLearningSession = async (req, res) => {
  try {
    const { topic, difficulty } = req.body;
    const userId = req.user.userId;  // assuming JWT attaches user object

    if (!topic || !difficulty) {
      return res.status(400).json({ message: "Topic and difficulty required" });
    }

    const aiResponse = await generateLearningContent(topic, difficulty);

    await pool.query(
      `INSERT INTO learning_sessions (user_id, topic, difficulty, ai_response)
       VALUES ($1, $2, $3, $4)`,
      [userId, topic, difficulty, aiResponse]
    );

    recordAIGeneration();

    res.json({
      topic,
      difficulty,
      aiResponse
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "AI generation failed" });
  }
};

const getLearningHistory = async (req, res) => {
    const userId = req.user.userId; // match your JWT payload

    let { page = 1, limit = 5 } = req.query;

page = parseInt(page);
limit = parseInt(limit);

console.log("Parsed values:", page, limit);

// Validation
if (isNaN(page) || page < 1) {
  const error = new Error("Page must be a positive integer");
  error.statusCode = 400;
  throw error;
}

if (isNaN(limit) || limit < 1) {
  const error = new Error("Limit must be a positive integer");
  error.statusCode = 400;
  throw error;
}

if (limit > 50) {
  limit = 50; // enforce max cap
}

const offset = (page - 1) * limit;

    const sessionsQuery = `
  SELECT id, topic, difficulty, created_at
  FROM learning_sessions
  WHERE user_id = $1
  ORDER BY created_at DESC
  LIMIT $2 OFFSET $3
`;

const countQuery = `
  SELECT COUNT(*) 
  FROM learning_sessions
  WHERE user_id = $1
`;

const sessionsResult = await pool.query(sessionsQuery, [userId, limit, offset]);
const countResult = await pool.query(countQuery, [userId]);

const totalItems = parseInt(countResult.rows[0].count);
const totalPages = Math.ceil(totalItems / limit);

res.json({
  data: sessionsResult.rows,
  pagination: {
    currentPage: page,
    totalPages,
    totalItems
  }
});

};

const getLearningSessionById = async (req, res) => {
  try {
    const userId = req.user.userId;
    const sessionId = parseInt(req.params.id);

    const query = `
      SELECT id, topic, difficulty, ai_response, created_at
      FROM learning_sessions
      WHERE id = $1 AND user_id = $2
    `;

    const result = await pool.query(query, [sessionId, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Session not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch session" });
  }
};

const deleteLearningSession = async (req, res) => {
  try {
    const userId = req.user.userId;
    const sessionId = parseInt(req.params.id);

    const query = `
      DELETE FROM learning_sessions
      WHERE id = $1 AND user_id = $2
      RETURNING id
    `;

    const result = await pool.query(query, [sessionId, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Session not found or not authorized" });
    }

    res.json({ message: "Session deleted successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete session" });
  }
};

module.exports = {
  createLearningSession,
  getLearningHistory,
  getLearningSessionById,
  deleteLearningSession
};

const express = require("express");
const rateLimit = require("express-rate-limit");
const asyncHandler = require("../utils/asyncHandler");

const {
  createLearningSession,
  getLearningHistory,
  getLearningSessionById,
  deleteLearningSession
} = require("../controllers/aiController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const generateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: {
    message: "Too many AI generation requests. Please try again later."
  }
});

router.post(
  "/generate",
  authMiddleware,
  generateLimiter,
  asyncHandler(createLearningSession)
);

router.get(
  "/history",
  authMiddleware,
  asyncHandler(getLearningHistory)
);

router.get(
  "/session/:id",
  authMiddleware,
  asyncHandler(getLearningSessionById)
);

router.delete(
  "/session/:id",
  authMiddleware,
  asyncHandler(deleteLearningSession)
);

module.exports = router;
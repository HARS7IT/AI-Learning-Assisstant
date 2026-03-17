require("dotenv").config();
const axios = require("axios");

const generateLearningContent = async (topic, difficulty) => {
  const prompt = `
Generate structured learning content for topic: "${topic}"
Difficulty: "${difficulty}"

Return ONLY valid JSON in this format:

{
  "title": "",
  "introduction": "",
  "core_concepts": [
    { "concept": "", "explanation": "" }
  ],
  "examples": [
    { "title": "", "description": "" }
  ],
  "summary": "",
  "practice_questions": [
    { "question": "", "answer": "" }
  ]
}

Do not include markdown.
Do not include text outside JSON.
Only return valid JSON.
`;

  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      contents: [
        {
          parts: [{ text: prompt }]
        }
      ]
    }
  );

  const rawText = response.data.candidates[0].content.parts[0].text;

// Remove markdown if Gemini wraps JSON in ```
const cleaned = rawText
  .replace(/```json/g, "")
  .replace(/```/g, "")
  .trim();

let parsed;

try {
  parsed = JSON.parse(cleaned);
} catch (error) {
  throw new Error("AI did not return valid JSON");
}

return parsed;
};

module.exports = { generateLearningContent };
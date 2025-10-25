// backend/routes/chatbotRoutes.js

// ✅ Import dependencies only once
const express = require("express");
const router = express.Router();
const OpenAI = require("openai").default;
const chatbotController = require("../controllers/chatbotController");

// ✅ Correct OpenRouter configuration
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_API_BASE_URL || "https://api.openai.com/v1",
});

// ✅ Version 1: Direct OpenAI Integration
router.post("/query", async (req, res) => {
  try {
    const { message, conversationId } = req.body;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo", // you can also use 'gpt-4o-mini' for faster responses
      messages: [
        { role: "system", content: "You are a professional HR recruiter. Be helpful and polite." },
        { role: "user", content: message },
      ],
    });

    const reply = completion.choices[0].message.content;
    res.json({ reply, conversationId: conversationId || Date.now().toString() });
  } catch (error) {
    console.error("Chatbot Error:", error);
    res.status(500).json({ error: "Chatbot error", details: error.message });
  }
});

// ✅ Version 2: Modular Controller-Based Integration
router.post("/query", chatbotController.query);

// ✅ Export only one router (single instance)
module.exports = router;

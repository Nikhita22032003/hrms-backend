// ✅ feedbackController.js
const axios = require("axios");
const { db } = require("../config/firebaseAdmin"); // Firestore admin
require("dotenv").config();

/**
 * POST /api/feedback/analyze
 * Analyze a feedback text using AI (OpenRouter)
 */
async function analyzeFeedback(req, res) {
  try {
    const { text, context } = req.body;
    if (!text || typeof text !== "string") {
      return res.status(400).json({ message: "Invalid feedback text" });
    }

    const prompt = `
You are an assistant that receives an employee feedback text. Return only a JSON object with keys:
- sentiment: one of "positive", "neutral", "negative"
- score: float between -1.0 (very negative) and 1.0 (very positive)
- reasons: short array of 1-3 strings explaining why

Feedback: """${text}"""
Respond with valid JSON only.
`;

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    // Parse AI JSON response
    const aiText = response.data.choices?.[0]?.message?.content || "";
    let parsed;
    try {
      parsed = JSON.parse(aiText.match(/\{[\s\S]*\}/)?.[0] || "{}");
    } catch {
      // Fallback if AI output not valid JSON
      const lower = aiText.toLowerCase();
      let sentiment = "neutral";
      let score = 0;
      if (lower.includes("negative") || lower.includes("bad")) {
        sentiment = "negative";
        score = -0.6;
      }
      if (lower.includes("positive") || lower.includes("good")) {
        sentiment = "positive";
        score = 0.6;
      }
      parsed = { sentiment, score, reasons: [aiText.slice(0, 150)] };
    }

    // Save to Firestore
    const feedbackDoc = {
      uid: req.user?.uid || null,
      email: req.user?.email || null,
      text,
      context: context || null,
      sentiment: parsed.sentiment,
      score: parsed.score,
      reasons: parsed.reasons || [],
      analyzedAt: new Date().toISOString(),
    };

    const savedRef = await db.collection("feedback").add(feedbackDoc);

    return res.json({
      success: true,
      data: { id: savedRef.id, ...feedbackDoc },
    });
  } catch (err) {
    console.error("analyzeFeedback err", err.response?.data || err.message);
    return res
      .status(500)
      .json({ message: "Failed to analyze feedback", error: err.message });
  }
}

/**
 * GET /api/feedback/summary?days=30
 * Returns feedback stats (positive/neutral/negative, avg score, samples)
 */
async function getFeedbackSummary(req, res) {
  try {
    const days = parseInt(req.query.days || "30", 10);
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

    const snapshot = await db
      .collection("feedback")
      .where("analyzedAt", ">=", since)
      .get();

    const stats = {
      total: 0,
      positive: 0,
      neutral: 0,
      negative: 0,
      avgScore: 0,
      samples: [],
    };

    let totalScore = 0;
    snapshot.forEach((doc) => {
      const d = doc.data();
      stats.total += 1;
      const s = d.sentiment || "neutral";
      if (s === "positive") stats.positive += 1;
      if (s === "neutral") stats.neutral += 1;
      if (s === "negative") stats.negative += 1;
      totalScore += Number(d.score || 0);
      if (stats.samples.length < 20) {
        stats.samples.push({
          id: doc.id,
          text: d.text,
          sentiment: d.sentiment,
          score: d.score,
          analyzedAt: d.analyzedAt,
        });
      }
    });

    stats.avgScore = stats.total ? totalScore / stats.total : 0;
    return res.json(stats);
  } catch (err) {
    console.error("getFeedbackSummary err", err);
    return res
      .status(500)
      .json({ message: "Failed to get summary", error: err.message });
  }
}

module.exports = { analyzeFeedback, getFeedbackSummary };

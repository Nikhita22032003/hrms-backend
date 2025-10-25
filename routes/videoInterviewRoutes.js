// backend/routes/videoInterviewRoutes.js
const express = require("express");
const router = express.Router();
const axios = require("axios");

// POST /api/video-interview/analyze
router.post("/analyze", async (req, res) => {
  try {
    const { videoUrl } = req.body;
    if (!videoUrl) return res.status(400).json({ message: "No video URL provided" });

    // Option A: Call an external API (example)
    // const response = await axios.post("https://demo-ai-service.com/analyze", { videoUrl });
    // const result = response.data;

    // Option B: Local fake demo processing (fast, free)
    const result = {
      score: Math.floor(Math.random() * 100),
      insights: [
        "Candidate speaks clearly",
        "Shows confidence in answers",
        "Strong technical knowledge",
      ],
    };

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

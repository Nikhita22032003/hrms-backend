// backend/routes/resumeRoutes.js
const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// Helper function for simple resume analysis
function analyzeText(text) {
  const skills = [];
  const keywords = ["JavaScript", "React", "Node", "Python", "SQL"];
  keywords.forEach((k) => {
    if (text.includes(k)) skills.push(k);
  });

  const score = Math.min(100, skills.length * 20); // simple scoring
  const summary = `Candidate matches ${skills.length} key skills.`;
  const highlights = skills.map((s) => `Has experience in ${s}`);

  return { score, summary, skills, highlights };
}

// Route: POST /api/resumes/analyze
router.post("/analyze", upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const filePath = req.file.path;
    const ext = path.extname(req.file.originalname).toLowerCase();
    let text = "";

    if (ext === ".pdf") {
      const data = fs.readFileSync(filePath);
      text = (await pdfParse(data)).text;
    } else if (ext === ".docx") {
      const { value } = await mammoth.extractRawText({ path: filePath });
      text = value;
    } else {
      text = fs.readFileSync(filePath, "utf8");
    }

    fs.unlinkSync(filePath); // delete uploaded file

    // Analyze text
    const analysis = analyzeText(text);

    res.json({
      ...analysis,
      extractedText: text.slice(0, 2000),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

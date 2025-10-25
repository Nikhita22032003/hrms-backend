const fs = require("fs");
const path = require("path");
const OpenAI = require("openai");
const formidable = require("formidable");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

exports.analyzeResume = async (req, res) => {
  try {
    const form = new formidable.IncomingForm();
    form.uploadDir = path.join(__dirname, "../uploads");
    form.keepExtensions = true;

    form.parse(req, async (err, fields, files) => {
      if (err) return res.status(500).json({ error: "File upload failed" });

      const file = files.file[0];
      console.log("✅ File received:", file.originalFilename);

      const resumeText = fs.readFileSync(file.filepath, "utf8");

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are an AI Resume Analyzer." },
          { role: "user", content: `Analyze this resume: ${resumeText}` },
        ],
      });

      const result = completion.choices[0].message.content;
      res.json({ analysis: result });
    });
  } catch (error) {
    console.error("❌ Error analyzing resume:", error);
    res.status(500).json({ error: error.message });
  }
};

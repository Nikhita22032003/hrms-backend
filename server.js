// =======================================
// ✅ Combined HRMS + Free Resume Proxy Backend
// =======================================

require('dotenv').config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

// ===============================
// ✅ Initialize Express App
// ===============================
const app = express();

// ===============================
// ✅ Middleware Setup
// ===============================
app.use(helmet()); // Security headers
app.use(cors({ origin: true })); // Allow cross-origin requests
app.use(express.json({ limit: "5mb" })); // Increased payload size
app.use(express.urlencoded({ extended: true }));

// ===============================
// ✅ Serve Uploaded Files
// ===============================
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ===============================
// 🔥 Firebase Initialization
// ===============================
const { admin, db } = require("./firebase/firebaseAdmin");

// ===============================
// ✅ Import Core HRMS Routes
// ===============================
const userRoutes = require("./routes/userRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const payrollRoutes = require("./routes/payrollRoutes");

// ===============================
// ✅ Import AI Feature Routes
// ===============================
const resumeRoutes = require("./routes/resumeRoutes");
const chatbotRoutes = require("./routes/chatbotRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const performanceRoutes = require("./routes/performanceRoutes");
const jobRoutes = require("./routes/jobRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const videoInterviewRoutes = require("./routes/videoInterviewRoutes");
// ===============================
// ✅ Rate Limiting for Chatbot
// ===============================
const chatLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 30,
  message: "Too many requests, please slow down.",
});

// ===============================
// ✅ Use HRMS Routes
// ===============================
app.use("/api/users", userRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/payroll", payrollRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/chatbot", chatLimiter, chatbotRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/performance", performanceRoutes);
app.use("/api/job", jobRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/video-interview", videoInterviewRoutes);
// ===============================
// ✅ Health Check + Firebase Test
// ===============================
app.get("/", async (req, res) => {
  try {
    await db.collection("testCollection").doc("serverTest").set({
      message: "Server connected to Firebase successfully!",
      timestamp: new Date(),
    });
    res.send("✅ HRMS Backend running & Firebase connection working fine!");
  } catch (error) {
    console.error("❌ Firebase test failed:", error);
    res.status(500).send("❌ Firebase connection error");
  }
});

// ===============================
// ✅ Free Resume Proxy Logic for Demo
// ===============================
const upload = multer({ dest: "uploads/" });

app.post("/api/free-resume/analyze", upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const filePath = req.file.path;
    const ext = path.extname(req.file.originalname).toLowerCase();
    let text = "";

    if (ext === ".pdf") text = (await pdfParse(fs.readFileSync(filePath))).text;
    else if (ext === ".docx") text = (await mammoth.extractRawText({ path: filePath })).value;
    else text = fs.readFileSync(filePath, "utf8");

    fs.unlinkSync(filePath);

    // -------------------------------
    // Simple "free AI" logic
    // -------------------------------
    const skills = [];
    const keywords = ["JavaScript", "React", "Node", "Python", "SQL"];
    keywords.forEach(k => { if (text.includes(k)) skills.push(k); });

    const score = Math.min(100, skills.length * 20);
    const summary = `Candidate matches ${skills.length} key skills.`;
    const highlights = skills.map(s => `Has experience in ${s}`);

    res.json({ score, summary, skills, highlights, extractedText: text.slice(0, 2000) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// ===============================
// ✅ Start Main HRMS Server
// ===============================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Combined Server running on port ${PORT}`));

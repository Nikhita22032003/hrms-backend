const { db } = require("../firebase/firebaseAdmin"); // Firebase Admin
const admin = require("firebase-admin");
const openai = require("../config/openaiClient");

// =====================
// 🔹 Utility: Predict Score
// =====================
const predictPerformanceScore = ({ attendance, tasksCompleted, satisfaction }) => {
  const score =
    0.4 * Number(attendance) +
    0.4 * Number(tasksCompleted) +
    0.2 * Number(satisfaction);

  return Math.min(Math.max(score, 0), 100); // Clamp between 0–100
};

// =====================
// 🔹 Predict Performance API
// =====================
exports.predictPerformance = async (req, res) => {
  try {
    const { employeeId, attendance, tasksCompleted, satisfaction } = req.body;

    // ✅ Validate inputs
    if (
      attendance === undefined ||
      tasksCompleted === undefined ||
      satisfaction === undefined
    ) {
      return res.status(400).json({ error: "All fields are required." });
    }

    // ✅ Calculate performance score
    const score = predictPerformanceScore({ attendance, tasksCompleted, satisfaction });

    // ✅ Prepare data to save
    const performanceData = {
      attendance,
      tasksCompleted,
      satisfaction,
      score,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    // ✅ If employeeId is provided → save under that doc
    // ✅ Otherwise → auto-generate a new document ID
    if (employeeId && employeeId.trim() !== "") {
      const employeeRef = db.collection("employees").doc(employeeId);
      await employeeRef.set({ performance: performanceData }, { merge: true });
    } else {
      await db.collection("performance").doc().set(performanceData);
    }

    // ✅ Return score
    res.status(200).json({
      success: true,
      message: "Performance predicted successfully",
      score,
    });
  } catch (error) {
    console.error("🔥 Performance prediction error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// =====================
// 🔹 Analyze Performance with AI (OpenAI API)
// =====================
exports.analyzePerformance = async (req, res) => {
  try {
    const { reviewNotes, kpis } = req.body;

    if (!reviewNotes && !kpis) {
      return res.status(400).json({ message: "Missing review notes or KPIs" });
    }

    const prompt = `
Analyze the following employee performance data and provide a detailed feedback summary.
Review Notes: ${reviewNotes || "N/A"}
KPIs: ${JSON.stringify(kpis || {}, null, 2)}
Give feedback on strengths, weaknesses, and suggestions for improvement.
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are an expert HR performance analyst." },
        { role: "user", content: prompt },
      ],
    });

    const aiFeedback = response.choices[0].message.content;

    res.status(200).json({
      success: true,
      message: "Performance analyzed successfully",
      aiFeedback,
    });
  } catch (error) {
    console.error("🔥 Performance analysis error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

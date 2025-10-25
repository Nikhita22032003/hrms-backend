// backend/controllers/analyticsController.js
const { db } = require("../firebaseConfig");

exports.getAnalyticsData = async (req, res) => {
  try {
    // Example: retrieve analytics data from Firestore
    const snapshot = await db.collection("employeeAnalytics").get();
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    res.json({ success: true, data });
  } catch (error) {
    console.error("Analytics fetch error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch analytics data" });
  }
};

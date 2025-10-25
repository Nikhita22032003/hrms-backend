// backend/routes/analyticsRoutes.js
const express = require("express");
const router = express.Router();
const { getAnalyticsData } = require("../controllers/analyticsController");
const verifyToken = require("../middleware/verifyToken");

// GET /api/analytics
router.get("/", verifyToken, getAnalyticsData);

module.exports = router;

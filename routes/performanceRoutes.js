const express = require("express");
const router = express.Router();
const { predictPerformance, analyzePerformance } = require("../controllers/performanceController");
const verifyToken = require("../middleware/verifyToken");

// POST /api/performance/predict
router.post("/predict", predictPerformance);


// POST /api/performance/analyze
router.post("/analyze", analyzePerformance);

module.exports = router;

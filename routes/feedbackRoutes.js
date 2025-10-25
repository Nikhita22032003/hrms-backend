const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');

// POST /api/feedback/analyze -> existing
router.post('/analyze', feedbackController.analyzeFeedback);

// ✅ NEW: GET /api/feedback/summary
router.get('/summary', feedbackController.getFeedbackSummary);

module.exports = router;

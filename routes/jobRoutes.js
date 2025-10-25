const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');


router.post('/generate', jobController.generateJobDescription);


module.exports = router;
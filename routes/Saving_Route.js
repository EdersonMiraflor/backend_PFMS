const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { getMonthlySavingsSummary } = require('../controller/Saving_Controller');

// Get monthly savings summary with running totals (protected)
// Optional query params: startYear, startMonth, endYear, endMonth
router.get('/saving/summary', authenticateToken, getMonthlySavingsSummary);

module.exports = router;
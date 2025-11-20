const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { getFinancialReportSummary, getAvailableYearsForUser } = require('../controller/Report_Controller');

// Protected route - requires authentication


// New summary report route (protected)
router.post('/report/summary', authenticateToken, getFinancialReportSummary);

// Get available years for dropdown (protected)
router.get('/report/years', authenticateToken, getAvailableYearsForUser);

module.exports = router;    
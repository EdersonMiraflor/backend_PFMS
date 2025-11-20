// In PFMS_Backend/routes/Visualization_Route.js
const express = require('express');
const router = express.Router();
const { getMonthlySavings, getMonthlyExpenses, getMonthlyIncomes, getMonthlySavingsExpenses } = require('../controller/Chart_Controller');
const { authenticateToken } = require('../middleware/auth');

// Route for monthly savings
router.get('/monthly-savings', authenticateToken, getMonthlySavings);

// Route for monthly expenses
router.get('/monthly-expenses', authenticateToken, getMonthlyExpenses);

// Route for monthly incomes
router.get('/monthly-incomes', authenticateToken, getMonthlyIncomes);

// Route for monthly savings and expenses
router.get('/monthly-savings-expenses', authenticateToken, getMonthlySavingsExpenses);

// New route for split graph: monthly savings and expenses
router.get('/monthly-savings-expenses', authenticateToken, (req, res) => {
    getMonthlySavingsExpenses(req, res)
        .catch(error => {
            console.error('Error in getMonthlySavingsExpenses route:', error);
            res.status(500).json({ 
                success: false, 
                error: 'An unexpected error occurred while fetching monthly savings and expenses' 
            });
        });
});

module.exports = router;
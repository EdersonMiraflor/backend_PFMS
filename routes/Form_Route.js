const express = require('express');
const router = express.Router();
const { insertExpenseForm } = require('../controller/AddExpensess_Controller');
const { insertIncomeForm } = require('../controller/AddIncome_Controller');
const { authenticateToken } = require('../middleware/auth');

// Protected route - requires authentication
router.post('/addExpensess', authenticateToken, insertExpenseForm);

router.post('/addIncome', authenticateToken, insertIncomeForm);

module.exports = router;    
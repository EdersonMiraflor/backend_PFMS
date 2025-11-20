const express = require('express');
const router = express.Router();
const { 
  getAvailableDates, 
  getRecordsByDate, 
  updateIncomeRecord, 
  updateExpenseRecord, 
  deleteIncomeRecord, 
  deleteExpenseRecord 
} = require('../controller/Modify_Controller');
const { authenticateToken } = require('../middleware/auth');

// Protected routes - require authentication
router.get('/modify/dates', authenticateToken, getAvailableDates);
router.post('/modify/records', authenticateToken, getRecordsByDate);
router.put('/modify/income', authenticateToken, updateIncomeRecord);
router.put('/modify/expenses', authenticateToken, updateExpenseRecord);
router.delete('/modify/income', authenticateToken, deleteIncomeRecord);
router.delete('/modify/expenses', authenticateToken, deleteExpenseRecord);

module.exports = router;    
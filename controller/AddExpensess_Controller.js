const InsertModel = require('../model/AddExpensess_Model');

// Insert a new expense and return the result
async function insertExpenseForm(req, res) {
  const { expense_name, deduction_amount, expense_type } = req.body;
  
  // Input validation
  if (!expense_name || !deduction_amount || !expense_type) {
    return res.status(400).json({ error: 'Expense Name, Expense Type and Deduction Amount are required' });
  }

  try {
    // Call the model to perform the database operation (pass user_id from authenticated user)
    const result = await InsertModel.insertExpenseForm(expense_name, expense_type, Number(deduction_amount), req.user.id);
    
    if (!result.success) {
      return res.status(500).json({ error: result.error });
    }
    
    return res.status(201).json({ expense: result.expense });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  insertExpenseForm,
};
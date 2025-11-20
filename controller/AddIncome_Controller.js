const InsertModel = require('../model/AddIncome_Model');

// Insert a new expense and return the result
async function insertIncomeForm(req, res) {
  const { income_name, gained_amount, income_type } = req.body;
  
  // Input validation
  if (!income_name || !gained_amount  || !income_type) {
    return res.status(400).json({ error: 'Income Name, Income Type are required' });
  }

  try {
    // Call the model to perform the database operation (pass user_id from authenticated user)
    const result = await InsertModel.insertIncomeForm(income_name, income_type, Number(gained_amount), req.user.id);
    
    if (!result.success) {
      return res.status(500).json({ error: result.error });
    }
    
    return res.status(201).json({ income: result.income });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  insertIncomeForm,
};
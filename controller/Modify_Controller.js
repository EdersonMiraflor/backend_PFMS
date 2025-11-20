const ModifyModel = require('../model/Modify_Model');

// Get available dates for income or expenses
async function getAvailableDates(req, res) {
  const { recordType } = req.query;
  const user_id = req.user.id;

  if (!recordType || (recordType !== 'income' && recordType !== 'expenses')) {
    return res.status(400).json({ error: 'Valid recordType (income or expenses) is required' });
  }

  try {
    const result = await ModifyModel.getAvailableDates(user_id, recordType);
    
    if (!result.success) {
      return res.status(500).json({ error: result.error });
    }
    
    return res.status(200).json({ dates: result.dates });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

// Get records by date
async function getRecordsByDate(req, res) {
  const { recordType, year, month } = req.body;
  const user_id = req.user.id;

  if (!recordType || (recordType !== 'income' && recordType !== 'expenses')) {
    return res.status(400).json({ error: 'Valid recordType (income or expenses) is required' });
  }

  if (!year || !month) {
    return res.status(400).json({ error: 'Year and month are required' });
  }

  try {
    const result = await ModifyModel.getRecordsByDate(user_id, recordType, year, month);
    
    if (!result.success) {
      return res.status(500).json({ error: result.error });
    }
    
    return res.status(200).json({ records: result.records });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

// Update income record
async function updateIncomeRecord(req, res) {
  const { recordId, income_name, income_type, gained_amount } = req.body;
  const user_id = req.user.id;

  if (!recordId || !income_name || !income_type || !gained_amount) {
    return res.status(400).json({ error: 'Record ID, income name, income type, and gained amount are required' });
  }

  try {
    const result = await ModifyModel.updateIncomeRecord(
      recordId, 
      income_name, 
      income_type, 
      Number(gained_amount), 
      user_id
    );
    
    if (!result.success) {
      return res.status(500).json({ error: result.error });
    }
    
    return res.status(200).json({ record: result.record });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

// Update expense record
async function updateExpenseRecord(req, res) {
  const { recordId, expense_name, expense_type, deduction_amount } = req.body;
  const user_id = req.user.id;

  if (!recordId || !expense_name || !expense_type || !deduction_amount) {
    return res.status(400).json({ error: 'Record ID, expense name, expense type, and deduction amount are required' });
  }

  try {
    const result = await ModifyModel.updateExpenseRecord(
      recordId, 
      expense_name, 
      expense_type, 
      Number(deduction_amount), 
      user_id
    );
    
    if (!result.success) {
      return res.status(500).json({ error: result.error });
    }
    
    return res.status(200).json({ record: result.record });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

// Delete income record
async function deleteIncomeRecord(req, res) {
  const { recordId } = req.body;
  const user_id = req.user.id;

  if (!recordId) {
    return res.status(400).json({ error: 'Record ID is required' });
  }

  try {
    const result = await ModifyModel.deleteIncomeRecord(recordId, user_id);
    
    if (!result.success) {
      return res.status(500).json({ error: result.error });
    }
    
    return res.status(200).json({ message: 'Record deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

// Delete expense record
async function deleteExpenseRecord(req, res) {
  const { recordId } = req.body;
  const user_id = req.user.id;

  if (!recordId) {
    return res.status(400).json({ error: 'Record ID is required' });
  }

  try {
    const result = await ModifyModel.deleteExpenseRecord(recordId, user_id);
    
    if (!result.success) {
      return res.status(500).json({ error: result.error });
    }
    
    return res.status(200).json({ message: 'Record deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  getAvailableDates,
  getRecordsByDate,
  updateIncomeRecord,
  updateExpenseRecord,
  deleteIncomeRecord,
  deleteExpenseRecord,
};
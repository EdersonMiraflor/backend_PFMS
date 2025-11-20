const supabase = require('../configure/supabase');

// Get available dates (months and years) for income or expenses
async function getAvailableDates(user_id, recordType) {
  try {
    const tableName = recordType === 'income' ? 'income' : 'expenses';
    
    const { data, error } = await supabase
      .from(tableName)
      .select('created_at')
      .eq('user_id', user_id)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    // Extract unique month-year combinations
    const dateSet = new Set();
    if (data && data.length > 0) {
      data.forEach(record => {
        const date = new Date(record.created_at);
        const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        dateSet.add(monthYear);
      });
    }

    const dates = Array.from(dateSet).sort().reverse();
    return { success: true, dates };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Get records by month and year for income or expenses
async function getRecordsByDate(user_id, recordType, year, month) {
  try {
    const tableName = recordType === 'income' ? 'income' : 'expenses';
    const monthNumber = String(month).padStart(2, '0');
    const lastDay = new Date(year, month, 0).getDate();
    
    const startDate = `${year}-${monthNumber}-01T00:00:00.000Z`;
    const endDate = `${year}-${monthNumber}-${String(lastDay).padStart(2, '0')}T23:59:59.999Z`;

    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .eq('user_id', user_id)
      .gte('created_at', startDate)
      .lte('created_at', endDate)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return { success: true, records: data || [] };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Update income record
async function updateIncomeRecord(recordId, income_name, income_type, gained_amount, user_id) {
  try {
    const { data, error } = await supabase
      .from('income')
      .update({ income_name, income_type, gained_amount })
      .eq('id', recordId)
      .eq('user_id', user_id)
      .select();

    if (error) {
      throw new Error(error.message);
    }

    if (!data || !data[0]) {
      throw new Error('Record not found or update failed');
    }

    return { success: true, record: data[0] };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Update expense record
async function updateExpenseRecord(recordId, expense_name, expense_type, deduction_amount, user_id) {
  try {
    const { data, error } = await supabase
      .from('expenses')
      .update({ expense_name, expense_type, deduction_amount })
      .eq('id', recordId)
      .eq('user_id', user_id)
      .select();

    if (error) {
      throw new Error(error.message);
    }

    if (!data || !data[0]) {
      throw new Error('Record not found or update failed');
    }

    return { success: true, record: data[0] };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Delete income record
async function deleteIncomeRecord(recordId, user_id) {
  try {
    const { error } = await supabase
      .from('income')
      .delete()
      .eq('id', recordId)
      .eq('user_id', user_id);

    if (error) {
      throw new Error(error.message);
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Delete expense record
async function deleteExpenseRecord(recordId, user_id) {
  try {
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', recordId)
      .eq('user_id', user_id);

    if (error) {
      throw new Error(error.message);
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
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
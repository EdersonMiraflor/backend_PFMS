const supabase = require('../configure/supabase');

// Model function to insert a new expense into the database
async function insertExpenseForm(expense_name, expense_type, deduction_amount, user_id) {
  try {
    const { data, error } = await supabase
      .from('expenses')
      .insert([{ expense_name, expense_type, deduction_amount, user_id }])
      .select();

    if (error) {
      throw new Error(error.message);
    }

    if (!data || !data[0]) {
      throw new Error('Insert failed; check table config and credentials');
    }

    return { success: true, expense: data[0] };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

module.exports = {
  insertExpenseForm,
};
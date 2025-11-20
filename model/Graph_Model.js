const supabase = require('../configure/supabase');

// Model function to insert a new expense into the database
async function displayGraph(income_report, expense_report, saving_report, user_id) {
  try {
    const { data, error } = await supabase
      .from('income')
      .insert([{ income_report, expense_report, saving_report, user_id }])
      .select();

    if (error) {
      throw new Error(error.message);
    }

    if (!data || !data[0]) {
      throw new Error('Insert failed; check table config and credentials');
    }

    return { success: true, income: data[0] };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

module.exports = {
  displayGraph,
};
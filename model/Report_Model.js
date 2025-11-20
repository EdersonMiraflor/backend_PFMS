const supabase = require('../configure/supabase');

// This function gets all the income and expenses for a given user and month/year,
// then calculates and organizes the data for use in a financial report.
async function getReportSummary(user_id, month, year) {
  // Make sure month is always 2 digits (e.g., '03' for March)
  const monthNumber = String(month).padStart(2, '0');

  // Get the first and last datetime for the month
  // Calculate the last day of the month properly
  // JavaScript Date months are 0-indexed (0=Jan, 11=Dec), so we use month as-is (1-12) and it becomes next month
  const lastDay = new Date(year, month, 0).getDate(); // day 0 of month = last day of previous month
  
  const startDate = `${year}-${monthNumber}-01T00:00:00.000Z`;
  const endDate = `${year}-${monthNumber}-${String(lastDay).padStart(2, '0')}T23:59:59.999Z`;

  // 1. Query incomes for this user and month
  const incomeResult = await supabase
    .from('income')
    .select('income_name, income_type, gained_amount, created_at, user_id')
    .eq('user_id', user_id)
    .gte('created_at', startDate)
    .lte('created_at', endDate);
  if (incomeResult.error) {
    throw new Error('Failed to query income: ' + incomeResult.error.message);
  }
  const allIncomes = incomeResult.data || [];

  // Organize incomes by category
  const incomesByType = {
    Primary_Income: [],
    Secondary_Income: []
  };
  let totalIncome = 0;
  for (let i = 0; i < allIncomes.length; i++) {
    const income = allIncomes[i];
    // Add each income to the right array based on its type
    if (income.income_type === 'Primary_Income') {
      incomesByType.Primary_Income.push(income);
    } else if (income.income_type === 'Secondary_Income') {
      incomesByType.Secondary_Income.push(income);
    }
    // Sum up the gained_amount to get the total income
    totalIncome += Number(income.gained_amount) || 0;
  }

  // 2. Query expenses for this user and month
  const expenseResult = await supabase
    .from('expenses')
    .select('expense_name, expense_type, deduction_amount, created_at, user_id')
    .eq('user_id', user_id)
    .gte('created_at', startDate)
    .lte('created_at', endDate);
  if (expenseResult.error) {
    throw new Error('Failed to query expenses: ' + expenseResult.error.message);
  }
  const allExpenses = expenseResult.data || [];

  // Organize expenses by category
  const expensesByType = {
    Essential_Expenses: [],
    Non_Essential_Expenses: []
  };
  let totalExpense = 0; // The total spending for the month
  for (let i = 0; i < allExpenses.length; i++) {
    const expense = allExpenses[i];
    // Add each expense to the right array based on its type
    if (expense.expense_type === 'Essential_Expenses') {
      expensesByType.Essential_Expenses.push(expense);
    } else if (expense.expense_type === 'Non_Essential_Expenses') {
      expensesByType.Non_Essential_Expenses.push(expense);
    }

    // Add up the deduction_amount to get the total expense
    // Make sure the value is a number
    totalExpense += Number(expense.deduction_amount) || 0;
  }

  // 3. Savings calculation
  // Savings = Total Income - Total Expenses
  const savings = totalIncome - totalExpense;

  // Put everything together into one result object
  const summary = {
    income: {
      byType: incomesByType,
      total: totalIncome
    },
    expenses: {
      byType: expensesByType,
      total: totalExpense
    },
    summary: {
      totalIncome: totalIncome,
      totalExpense: totalExpense,
      savings: savings
    }
  };
  return summary;
}

// This function gets the minimum and maximum years from both income and expenses tables
// for a given user, so we can populate the year dropdown dynamically
async function getAvailableYears(user_id) {
  try {
    // Get min and max years from income table
    const incomeMinResult = await supabase
      .from('income')
      .select('created_at')
      .eq('user_id', user_id)
      .order('created_at', { ascending: true })
      .limit(1);
    
    const incomeMaxResult = await supabase
      .from('income')
      .select('created_at')
      .eq('user_id', user_id)
      .order('created_at', { ascending: false })
      .limit(1);

    // Get min and max years from expenses table
    const expenseMinResult = await supabase
      .from('expenses')
      .select('created_at')
      .eq('user_id', user_id)
      .order('created_at', { ascending: true })
      .limit(1);
    
    const expenseMaxResult = await supabase
      .from('expenses')
      .select('created_at')
      .eq('user_id', user_id)
      .order('created_at', { ascending: false })
      .limit(1);

    // Extract years from the results
    const years = new Set();
    const currentYear = new Date().getFullYear();
    
    // Add current year and next year by default (for planning future entries)
    years.add(currentYear);
    years.add(currentYear + 1);

    // Extract year from income min
    if (incomeMinResult.data && incomeMinResult.data.length > 0) {
      const year = new Date(incomeMinResult.data[0].created_at).getFullYear();
      years.add(year);
    }

    // Extract year from income max
    if (incomeMaxResult.data && incomeMaxResult.data.length > 0) {
      const year = new Date(incomeMaxResult.data[0].created_at).getFullYear();
      years.add(year);
    }

    // Extract year from expense min
    if (expenseMinResult.data && expenseMinResult.data.length > 0) {
      const year = new Date(expenseMinResult.data[0].created_at).getFullYear();
      years.add(year);
    }

    // Extract year from expense max
    if (expenseMaxResult.data && expenseMaxResult.data.length > 0) {
      const year = new Date(expenseMaxResult.data[0].created_at).getFullYear();
      years.add(year);
    }

    // Convert Set to sorted array
    const yearArray = Array.from(years).sort((a, b) => a - b);
    
    // Get min and max years
    const minYear = yearArray.length > 0 ? Math.min(...yearArray) : currentYear;
    const maxYear = yearArray.length > 0 ? Math.max(...yearArray) : currentYear + 1;

    // Generate full range from min to max (including current year + 1 if not already there)
    const fullYearRange = [];
    const finalMaxYear = Math.max(maxYear, currentYear + 1);
    
    for (let year = minYear; year <= finalMaxYear; year++) {
      fullYearRange.push(year);
    }

    return { minYear, maxYear: finalMaxYear, years: fullYearRange };
  } catch (error) {
    // If there's an error, return default years (current year and next year)
    const currentYear = new Date().getFullYear();
    return {
      minYear: currentYear,
      maxYear: currentYear + 1,
      years: [currentYear, currentYear + 1]
    };
  }
}

// Export our functions for the controller to use
module.exports = { getReportSummary, getAvailableYears };

const supabase = require('../configure/supabase');
const { buildMonthlySavingsSummary } = require('./Saving_Model');

// Helper function to process expense data
function processExpenseData(data) {
  const expenseMap = new Map();
  data.forEach(expense => {
    const amount = parseFloat(expense.deduction_amount);
    if (expenseMap.has(expense.expense_name)) {
      expenseMap.set(expense.expense_name, expenseMap.get(expense.expense_name) + amount);
    } else {
      expenseMap.set(expense.expense_name, amount);
    }
  });

  const labels = Array.from(expenseMap.keys());
  const values = Array.from(expenseMap.values());
  const total = values.reduce((sum, value) => sum + value, 0);

  return { labels, values, total };
}

// Helper function to process income data
function processIncomeData(data) {
  const incomeMap = new Map();
  data.forEach(income => {
    const amount = parseFloat(income.gained_amount);
    if (incomeMap.has(income.income_name)) {
      incomeMap.set(income.income_name, incomeMap.get(income.income_name) + amount);
    } else {
      incomeMap.set(income.income_name, amount);
    }
  });

  const labels = Array.from(incomeMap.keys());
  const values = Array.from(incomeMap.values());
  const total = values.reduce((sum, value) => sum + value, 0);

  return { labels, values, total };
}

async function getMonthlySavings(user_id, year) {
  try {
    // Get current year if not provided
    const currentYear = year || new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1; // 1-12
    
    // Get savings data for the entire year up to current month
    const summary = await buildMonthlySavingsSummary(
      user_id,
      currentYear, 1,  // Start from January
      currentYear, currentMonth  // End at current month
    );

    // Initialize array with 12 months, fill with 0
    const monthlyData = Array(12).fill(0);
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    // Fill in the data we have
    summary.months.forEach(month => {
      const monthIndex = month.month - 1; // Convert to 0-based index
      monthlyData[monthIndex] = month.totalCurrentSavings;
    });

    // Only include months up to and including the current month
    const displayMonths = monthNames.slice(0, currentMonth);
    const displayData = monthlyData.slice(0, currentMonth);

    return {
      success: true,
      data: {
        months: displayMonths,
        savings: displayData,
        currentYear: currentYear
      }
    };
  } catch (error) {
    console.error('Error in getMonthlySavings:', error);
    return { 
      success: false, 
      error: error.message || 'Failed to fetch monthly savings data' 
    };
  }
}

// Get financial summary for a specific month
async function getFinancialSummary(user_id, year, month) {
  try {
    const summary = await buildMonthlySavingsSummary(
      user_id,
      year, month,
      year, month
    );

    // If no data for this month, return empty values
    const monthlyData = summary.months[0] || {
      totalIncome: 0,
      totalExpense: 0,
      currentSavings: 0,
      previousSavings: 0,
      totalCurrentSavings: 0
    };

    return {
      success: true,
      data: monthlyData
    };
  } catch (error) {
    console.error('Error in getFinancialSummary:', error);
    return { 
      success: false, 
      error: error.message || 'Failed to fetch financial summary' 
    };
  }
}

async function getMonthlyExpenses(user_id, year, month) {
  try {
    console.log(`Querying expenses for user ${user_id}, ${year}-${month}`);
    const start = `${year}-${String(month).padStart(2, '0')}-01`;
    const end = new Date(year, month, 0).toISOString().slice(0, 10);
    console.log(`Date range: ${start} to ${end}`);

    const { data, error } = await supabase
      .from('expenses')
      .select('expense_name, deduction_amount')
      .eq('user_id', user_id)
      .gte('created_at', `${start}T00:00:00.000Z`)
      .lte('created_at', `${end}T23:59:59.999Z`);

    if (error) {
      console.error('Supabase error:', error);
      throw new Error(`Database error: ${error.message}`);
    }

    console.log('Raw data from Supabase:', data);
    
    // If no data, return empty arrays and zero total
    if (!data || data.length === 0) {
      return {
        success: true,
        data: {
          labels: [],
          values: [],
          total: 0
        }
      };
    }

    const processedData = processExpenseData(data);

    return {
      success: true,
      data: processedData
    };
  } catch (error) {
    console.error('Error in getMonthlyExpenses:', error);
    return { 
      success: false, 
      error: error.message || 'Failed to fetch monthly expenses',
      details: error.details || error
    };
  }
}

async function getMonthlyIncomes(user_id, year, month) {
  try {
    console.log(`Querying incomes for user ${user_id}, ${year}-${month}`);
    const start = `${year}-${String(month).padStart(2, '0')}-01`;
    const end = new Date(year, month, 0).toISOString().slice(0, 10);
    console.log(`Date range: ${start} to ${end}`);

    const { data, error } = await supabase
      .from('income')
      .select('income_name, gained_amount')
      .eq('user_id', user_id)
      .gte('created_at', `${start}T00:00:00.000Z`)
      .lte('created_at', `${end}T23:59:59.999Z`);

    if (error) {
      console.error('Supabase error:', error);
      throw new Error(`Database error: ${error.message}`);
    }

    console.log('Raw income data from Supabase:', data);
    
    // If no data, return empty arrays and zero total
    if (!data || data.length === 0) {
      return {
        success: true,
        data: {
          labels: [],
          values: [],
          total: 0
        }
      };
    }

    const processedData = processIncomeData(data);

    return {
      success: true,
      data: processedData
    };
  } catch (error) {
    console.error('Error in getMonthlyIncomes:', error);
    return { 
      success: false,
      error: error.message || 'An unexpected error occurred while fetching monthly incomes',
      details: error.details || error
    };
  }
}

async function getMonthlySavingsExpenses(userId, year, currentMonth) {
  try {
    const summary = await buildMonthlySavingsSummary(userId, year, 1, year, 12);
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    const savings = [];
    const expenses = [];
    
    for (let i = 1; i <= 12; i++) {
      const found = summary.months.find(m => m.month === i);
      if (i <= currentMonth) {
        savings.push(found ? found.totalCurrentSavings : 0);
        expenses.push(found ? found.totalExpense : 0);
      } else {
        savings.push(0);
        expenses.push(0);
      }
    }
    
    return {
      success: true,
      data: {
        months: monthNames,
        savings,
        expenses
      }
    };
  } catch (error) {
    console.error('Error in getMonthlySavingsExpenses:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch monthly savings and expenses',
      details: error.details
    };
  }
}

module.exports = {
  getMonthlySavings,
  getFinancialSummary,
  getMonthlyExpenses,
  getMonthlyIncomes,
  getMonthlySavingsExpenses
};
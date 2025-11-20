const supabase = require('../configure/supabase');

// Helper function to get month name
function monthLabel(year, month) {
  const date = new Date(year, month - 1);
  return date.toLocaleString('default', { month: 'long', year: 'numeric' });
}

// Get minimum created_at date for a user
async function getMinCreatedAt(user_id) {
  try {
    // Get the earliest date from both income and expenses
    const { data: incomeData } = await supabase
      .from('income')
      .select('created_at')
      .eq('user_id', user_id)
      .order('created_at', { ascending: true })
      .limit(1)
      .single();

    const { data: expenseData } = await supabase
      .from('expenses')
      .select('created_at')
      .eq('user_id', user_id)
      .order('created_at', { ascending: true })
      .limit(1)
      .single();

    // Return the earliest date
    if (incomeData && expenseData) {
      return new Date(incomeData.created_at) < new Date(expenseData.created_at) 
        ? new Date(incomeData.created_at) 
        : new Date(expenseData.created_at);
    }
    return incomeData ? new Date(incomeData.created_at) : 
           expenseData ? new Date(expenseData.created_at) : null;
  } catch (error) {
    console.error('Error getting min created_at:', error);
    return null;
  }
}

// Build monthly savings with running total
// If range not provided, from first activity month to current month
async function buildMonthlySavingsSummary(user_id, startYear, startMonth, endYear, endMonth) {
  try {
    // Determine date range
    const now = new Date();
    const currentYear = now.getUTCFullYear();
    const currentMonth = now.getUTCMonth() + 1; // 1-12

    let startDate = null;
    if (startYear && startMonth) {
      startDate = new Date(Date.UTC(startYear, startMonth - 1, 1));
    } else {
      const minCreated = await getMinCreatedAt(user_id);
      startDate = minCreated ? new Date(Date.UTC(minCreated.getUTCFullYear(), minCreated.getUTCMonth(), 1)) : 
                              new Date(Date.UTC(currentYear, 0, 1)); // Default to start of current year
    }

    let endDate = null;
    if (endYear && endMonth) {
      endDate = new Date(Date.UTC(endYear, endMonth, 0, 23, 59, 59, 999)); // Last day of end month
    } else {
      endDate = new Date(Date.UTC(currentYear, currentMonth, 0, 23, 59, 59, 999)); // Last day of current month
    }

    // Get all income and expenses in the date range
    const { data: incomeData, error: incomeError } = await supabase
      .from('income')
      .select('gained_amount, created_at')
      .eq('user_id', user_id)
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    if (incomeError) throw incomeError;

    const { data: expenseData, error: expenseError } = await supabase
      .from('expenses')
      .select('deduction_amount, created_at')
      .eq('user_id', user_id)
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    if (expenseError) throw expenseError;

    // Initialize months data
    const monthlyData = new Map();
    let currentDate = new Date(startDate);
    
    // Initialize all months in range with 0 values
    while (currentDate <= endDate) {
      const year = currentDate.getUTCFullYear();
      const month = currentDate.getUTCMonth() + 1;
      const key = `${year}-${month.toString().padStart(2, '0')}`;
      
      if (!monthlyData.has(key)) {
        monthlyData.set(key, {
          year,
          month,
          income: 0,
          expense: 0
        });
      }
      
      // Move to first day of next month
      currentDate.setUTCMonth(currentDate.getUTCMonth() + 1, 1);
    }

    // Process income data
    incomeData?.forEach(item => {
      const date = new Date(item.created_at);
      const year = date.getUTCFullYear();
      const month = date.getUTCMonth() + 1;
      const key = `${year}-${month.toString().padStart(2, '0')}`;
      
      if (monthlyData.has(key)) {
        monthlyData.get(key).income += parseFloat(item.gained_amount || 0);
      }
    });

    // Process expense data
    expenseData?.forEach(item => {
      const date = new Date(item.created_at);
      const year = date.getUTCFullYear();
      const month = date.getUTCMonth() + 1;
      const key = `${year}-${month.toString().padStart(2, '0')}`;
      
      if (monthlyData.has(key)) {
        monthlyData.get(key).expense += parseFloat(item.deduction_amount || 0);
      }
    });

    // Calculate running totals and build result
    let runningTotal = 0;
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                      'July', 'August', 'September', 'October', 'November', 'December'];
    
    // Sort months chronologically
    const sortedMonths = Array.from(monthlyData.values()).sort((a, b) => {
      return (a.year - b.year) || (a.month - b.month);
    });

    // Calculate savings for each month
    const result = sortedMonths.map(data => {
      const currentSavings = data.income - data.expense;
      const previousSavings = runningTotal;
      runningTotal += currentSavings;

      return {
        label: `${monthNames[data.month - 1]} ${data.year}`,
        year: data.year,
        month: data.month,
        totalIncome: data.income,
        totalExpense: data.expense,
        currentSavings,
        previousSavings,
        totalCurrentSavings: runningTotal
      };
    });

    return {
      months: result,
      overallSavings: runningTotal
    };

  } catch (error) {
    console.error('Error in buildMonthlySavingsSummary:', error);
    throw error;
  }
}

module.exports = { buildMonthlySavingsSummary };
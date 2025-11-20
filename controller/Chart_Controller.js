const ChartModel = require('../model/Chart_Model');

// Get monthly savings data for the chart
async function getMonthlySavings(req, res) {
  try {
    const { year } = req.query;
    const result = await ChartModel.getMonthlySavings(req.user.id, year ? parseInt(year) : undefined);
    
    if (!result.success) {
      console.error('Error in getMonthlySavings:', result.error);
      return res.status(500).json({ 
        success: false,
        error: result.error || 'Failed to fetch monthly savings data' 
      });
    }
    
    return res.status(200).json({
      success: true,
      data: result.data
    });
  } catch (error) {
    console.error('Unexpected error in getMonthlySavings controller:', error);
    return res.status(500).json({ 
      success: false,
      error: 'An unexpected error occurred while fetching monthly savings data',
      details: error.message
    });
  }
}

// Get summary data for income and expenses for a specific month
async function getSummary(req, res) {
  try {
    const currentDate = new Date();
    const year = parseInt(req.query.year) || currentDate.getFullYear();
    const month = parseInt(req.query.month) || (currentDate.getMonth() + 1);
    
    // Validate month and year
    if (isNaN(month) || month < 1 || month > 12) {
      return res.status(400).json({
        success: false,
        error: 'Invalid month. Month must be between 1 and 12.'
      });
    }
    
    if (isNaN(year) || year < 2000 || year > 2100) {
      return res.status(400).json({
        success: false,
        error: 'Invalid year. Year must be between 2000 and 2100.'
      });
    }
    
    const result = await ChartModel.getFinancialSummary(req.user.id, year, month);
    
    if (!result.success) {
      console.error('Error in getFinancialSummary:', result.error);
      return res.status(500).json({ 
        success: false,
        error: result.error || 'Failed to fetch financial summary' 
      });
    }
    
    return res.status(200).json({
      success: true,
      data: result.data
    });
  } catch (error) {
    console.error('Unexpected error in getSummary controller:', error);
    return res.status(500).json({ 
      success: false,
      error: 'An unexpected error occurred while fetching financial summary',
      details: error.message
    });
  }
}

// Get monthly expenses data
async function getMonthlyExpenses(req, res) {
  try {
    // Default to current month and year if not provided
    const currentDate = new Date();
    const targetYear = req.query.year ? parseInt(req.query.year) : currentDate.getFullYear();
    const targetMonth = req.query.month ? parseInt(req.query.month) : (currentDate.getMonth() + 1);

    // Validate month and year
    if (isNaN(targetMonth) || targetMonth < 1 || targetMonth > 12) {
      return res.status(400).json({
        success: false,
        error: 'Invalid month. Month must be between 1 and 12.'
      });
    }
    
    if (isNaN(targetYear) || targetYear < 2000 || targetYear > 2100) {
      return res.status(400).json({
        success: false,
        error: 'Invalid year. Year must be between 2000 and 2100.'
      });
    }

    console.log(`Fetching expenses for user ${req.user.id}, year: ${targetYear}, month: ${targetMonth}`);
    
    const result = await ChartModel.getMonthlyExpenses(
      req.user.id, 
      targetYear, 
      targetMonth
    );

    if (!result.success) {
      console.error('Error in getMonthlyExpenses model:', result.error);
      // If it's a database error, return 500, otherwise return 400 for client errors
      const statusCode = result.error && result.error.includes('Database error') ? 500 : 400;
      return res.status(statusCode).json({
        success: false,
        error: result.error || 'Failed to fetch monthly expenses',
        details: result.details || {}
      });
    }

    return res.status(200).json({
      success: true,
      data: result.data || { labels: [], values: [], total: 0 }
    });
  } catch (error) {
    console.error('Unexpected error in getMonthlyExpenses controller:', error);
    return res.status(500).json({
      success: false,
      error: 'An unexpected error occurred while fetching monthly expenses',
      details: error.message || 'No additional error details available'
    });
  }
}

// Get monthly incomes data
async function getMonthlyIncomes(req, res) {
  try {
    // Default to current month and year if not provided
    const currentDate = new Date();
    const targetYear = req.query.year ? parseInt(req.query.year) : currentDate.getFullYear();
    const targetMonth = req.query.month ? parseInt(req.query.month) : (currentDate.getMonth() + 1);

    // Validate month and year
    if (isNaN(targetMonth) || targetMonth < 1 || targetMonth > 12) {
      return res.status(400).json({
        success: false,
        error: 'Invalid month. Month must be between 1 and 12.'
      });
    }
    
    if (isNaN(targetYear) || targetYear < 2000 || targetYear > 2100) {
      return res.status(400).json({
        success: false,
        error: 'Invalid year. Year must be between 2000 and 2100.'
      });
    }

    console.log(`Fetching incomes for user ${req.user.id}, year: ${targetYear}, month: ${targetMonth}`);
    
    const result = await ChartModel.getMonthlyIncomes(
      req.user.id, 
      targetYear, 
      targetMonth
    );

    if (!result.success) {
      console.error('Error in getMonthlyIncomes model:', result.error);
      // If it's a database error, return 500, otherwise return 400 for client errors
      const statusCode = result.error && result.error.includes('Database error') ? 500 : 400;
      return res.status(statusCode).json({
        success: false,
        error: result.error || 'Failed to fetch monthly incomes',
        details: result.details || {}
      });
    }

    return res.status(200).json({
      success: true,
      data: result.data || { labels: [], values: [], total: 0 }
    });
  } catch (error) {
    console.error('Unexpected error in getMonthlyIncomes controller:', error);
    return res.status(500).json({
      success: false,
      error: 'An unexpected error occurred while fetching monthly incomes',
      details: error.message || 'No additional error details available'
    });
  }
}

// Get monthly savings and expenses for the current year
async function getMonthlySavingsExpenses(req, res) {
  try {
    const now = new Date();
    const year = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    
    const result = await ChartModel.getMonthlySavingsExpenses(
      req.user.id,
      year,
      currentMonth
    );

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error || 'Failed to fetch monthly savings and expenses',
        details: result.details
      });
    }

    return res.status(200).json({
      success: true,
      data: result.data
    });
  } catch (error) {
    console.error('Error in getMonthlySavingsExpenses controller:', error);
    return res.status(500).json({
      success: false,
      error: 'An unexpected error occurred while fetching monthly savings and expenses',
      details: error.message
    });
  }
}

module.exports = {
  getMonthlyExpenses,
  getMonthlyIncomes,
  getMonthlySavings,
  getSummary,
  getMonthlySavingsExpenses
};
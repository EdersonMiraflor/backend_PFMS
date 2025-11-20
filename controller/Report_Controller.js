const { getReportSummary, getAvailableYears } = require('../model/Report_Model');

// Controller to handle getting financial summary report
async function getFinancialReportSummary(req, res) {
  const { month, year } = req.body;
  const user_id = req.user.id;

  if (!month || !year) {
    return res.status(400).json({ error: 'Month and year are required.' });
  }

  try {
    const summary = await getReportSummary(user_id, month, year);
    return res.status(200).json(summary);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

// Controller to get available years for the year dropdown
async function getAvailableYearsForUser(req, res) {
  const user_id = req.user.id;

  try {
    const yearData = await getAvailableYears(user_id);
    return res.status(200).json(yearData);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

module.exports = {
  getFinancialReportSummary,
  getAvailableYearsForUser,
};

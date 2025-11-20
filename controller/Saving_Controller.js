const { buildMonthlySavingsSummary } = require('../model/Saving_Model');

// GET /saving/summary
// Optional query params: startYear, startMonth, endYear, endMonth
async function getMonthlySavingsSummary(req, res) {
  const user_id = req.user.id;

  const { startYear, startMonth, endYear, endMonth } = req.query;

  // Validate optional params if provided
  const parseIntOrUndefined = (v) => (v !== undefined ? parseInt(v, 10) : undefined);
  const sy = parseIntOrUndefined(startYear);
  const sm = parseIntOrUndefined(startMonth);
  const ey = parseIntOrUndefined(endYear);
  const em = parseIntOrUndefined(endMonth);

  if ((sy && (!sm || sy < 1900 || sm < 1 || sm > 12)) || (ey && (!em || ey < 1900 || em < 1 || em > 12))) {
    return res.status(400).json({ error: 'Invalid start/end month/year parameters.' });
  }

  try {
    const summary = await buildMonthlySavingsSummary(user_id, sy, sm, ey, em);
    return res.status(200).json(summary);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

module.exports = { getMonthlySavingsSummary };
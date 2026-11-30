const analyticsService = require('../services/analyticsService');

async function getMonthly(req, res) {
  const result = await analyticsService.getMonthlyAnalytics(req.user.id, req.validated.query);
  res.status(200).json(result);
}

module.exports = {
  getMonthly,
};

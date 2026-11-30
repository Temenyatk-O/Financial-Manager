const budgetService = require('../services/budgetService');

async function listBudgets(req, res) {
  const result = await budgetService.listBudgets(req.user.id, req.validated.query);
  res.status(200).json(result);
}

async function upsertBudget(req, res) {
  const result = await budgetService.upsertBudget(req.user.id, req.validated.body);
  res.status(200).json(result);
}

module.exports = {
  listBudgets,
  upsertBudget,
};

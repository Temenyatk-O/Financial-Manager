const goalService = require('../services/goalService');

async function listGoals(req, res) {
  const result = await goalService.listGoals(req.user.id);
  res.status(200).json(result);
}

async function createGoal(req, res) {
  const result = await goalService.createGoal(req.user.id, req.validated.body);
  res.status(201).json(result);
}

async function updateGoal(req, res) {
  const result = await goalService.updateGoal(
    req.user.id,
    req.validated.params.id,
    req.validated.body
  );
  res.status(200).json(result);
}

async function deleteGoal(req, res) {
  const result = await goalService.deleteGoal(req.user.id, req.validated.params.id);
  res.status(200).json(result);
}

async function deleteAllGoals(req, res) {
  const result = await goalService.deleteAllGoals(req.user.id);
  res.status(200).json(result);
}

async function contributeToGoal(req, res) {
  const result = await goalService.contributeToGoal(
    req.user.id,
    req.validated.params.id,
    req.validated.body
  );
  res.status(200).json(result);
}

module.exports = {
  listGoals,
  createGoal,
  updateGoal,
  contributeToGoal,
  deleteGoal,
  deleteAllGoals,
};

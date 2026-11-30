const { AppError } = require('../middleware/errorHandler');
const goalRepository = require('../repositories/goalRepository');

async function listGoals(userId) {
  const items = await goalRepository.findAllByUser(userId);
  return { items };
}

async function createGoal(userId, payload) {
  const goal = await goalRepository.create({ userId, ...payload });
  return { goal };
}

async function updateGoal(userId, goalId, fields) {
  const goal = await goalRepository.updateByIdAndUser(goalId, userId, fields);
  if (!goal) {
    throw new AppError(404, 'NOT_FOUND', 'Goal not found');
  }
  return { goal };
}

async function deleteGoal(userId, goalId) {
  const deleted = await goalRepository.deleteByIdAndUser(goalId, userId);
  if (!deleted) {
    throw new AppError(404, 'NOT_FOUND', 'Goal not found');
  }
  return { success: true };
}

async function deleteAllGoals(userId) {
  await goalRepository.deleteAllByUser(userId);
  return { success: true };
}

module.exports = {
  listGoals,
  createGoal,
  updateGoal,
  deleteGoal,
  deleteAllGoals,
};

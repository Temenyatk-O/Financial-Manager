const { withTransaction } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');
const balanceRepository = require('../repositories/balanceRepository');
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

async function contributeToGoal(userId, goalId, { amount }) {
  return withTransaction(async (conn) => {
    const existing = await goalRepository.findByIdAndUserForUpdate(goalId, userId, conn);
    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Goal not found');
    }

    const goal = await goalRepository.incrementCurrentAmount(goalId, userId, amount, conn);
    const balance = await balanceRepository.applyDelta(userId, -amount, conn);

    return { goal, balance };
  });
}

module.exports = {
  listGoals,
  createGoal,
  updateGoal,
  contributeToGoal,
  deleteGoal,
  deleteAllGoals,
};

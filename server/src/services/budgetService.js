const { AppError } = require('../middleware/errorHandler');
const budgetRepository = require('../repositories/budgetRepository');
const categoryRepository = require('../repositories/categoryRepository');

async function listBudgets(userId, { month }) {
  const items = await budgetRepository.findByUserAndMonth(userId, month);
  return { month, items };
}

async function upsertBudget(userId, { categoryId, monthlyLimit, monthYear }) {
  const category = await categoryRepository.findAccessibleById(categoryId, userId);
  if (!category) {
    throw new AppError(404, 'NOT_FOUND', 'Category not found');
  }

  const budget = await budgetRepository.upsert({
    userId,
    categoryId,
    monthlyLimit,
    monthYear,
  });
  return { budget };
}

module.exports = {
  listBudgets,
  upsertBudget,
};

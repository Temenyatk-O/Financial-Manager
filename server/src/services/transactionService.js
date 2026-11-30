const { withTransaction } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');
const categoryRepository = require('../repositories/categoryRepository');
const transactionRepository = require('../repositories/transactionRepository');
const balanceRepository = require('../repositories/balanceRepository');

async function listTransactions(userId, query) {
  return transactionRepository.findPaginated(userId, query);
}

async function createTransaction(userId, { categoryId, amount, description, date }) {
  return withTransaction(async (conn) => {
    const category = await categoryRepository.findById(categoryId, conn);
    if (!category) {
      throw new AppError(404, 'NOT_FOUND', 'Category not found');
    }

    const transaction = await transactionRepository.create(
      { userId, categoryId, amount, description: description ?? null, date },
      conn
    );

    const delta = category.type === 'income' ? amount : -amount;
    const balance = await balanceRepository.applyDelta(userId, delta, conn);

    return { transaction, balance };
  });
}

async function updateTransaction(userId, transactionId, fields) {
  return withTransaction(async (conn) => {
    const existing = await transactionRepository.findByIdAndUserForUpdate(transactionId, userId, conn);
    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Transaction not found');
    }

    let targetType = existing.type;
    if (fields.categoryId !== undefined && fields.categoryId !== existing.categoryId) {
      const targetCategory = await categoryRepository.findById(fields.categoryId, conn);
      if (!targetCategory) {
        throw new AppError(404, 'NOT_FOUND', 'Category not found');
      }
      targetType = targetCategory.type;
    }

    const oldDelta = existing.type === 'income' ? existing.amount : -existing.amount;
    const nextAmount = fields.amount !== undefined ? fields.amount : existing.amount;
    const newDelta = targetType === 'income' ? nextAmount : -nextAmount;
    const netDelta = Number((newDelta - oldDelta).toFixed(2));

    const transaction = await transactionRepository.updateByIdAndUser(
      transactionId,
      userId,
      fields,
      conn
    );

    const balance =
      netDelta !== 0
        ? await balanceRepository.applyDelta(userId, netDelta, conn)
        : await balanceRepository.getByUserId(userId, conn);

    return { transaction, balance };
  });
}

async function deleteTransaction(userId, transactionId) {
  return withTransaction(async (conn) => {
    const existing = await transactionRepository.findByIdAndUserForUpdate(transactionId, userId, conn);
    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Transaction not found');
    }

    await transactionRepository.deleteByIdAndUser(transactionId, userId, conn);

    const reverseDelta = existing.type === 'income' ? -existing.amount : existing.amount;
    const balance = await balanceRepository.applyDelta(userId, reverseDelta, conn);

    return { success: true, balance };
  });
}

async function getBalance(userId) {
  const balance = await balanceRepository.getByUserId(userId);
  return { balance };
}

async function getSpending(userId, query) {
  const items = await transactionRepository.getSpendingBreakdown(userId, query);
  return { items };
}

async function deleteAllTransactions(userId) {
  return withTransaction(async (conn) => {
    await transactionRepository.deleteAllByUser(userId, conn);
    await balanceRepository.setBalance(userId, 0, conn);
    return { success: true, balance: 0 };
  });
}

async function deleteExpenseTransactions(userId) {
  return withTransaction(async (conn) => {
    const totalExpenses = await transactionRepository.sumExpensesByUserForUpdate(userId, conn);
    await transactionRepository.deleteExpensesByUser(userId, conn);
    const balance =
      totalExpenses !== 0
        ? await balanceRepository.applyDelta(userId, totalExpenses, conn)
        : await balanceRepository.getByUserId(userId, conn);
    return { success: true, balance };
  });
}

async function resetBalance(userId) {
  return withTransaction(async (conn) => {
    await balanceRepository.setBalance(userId, 0, conn);
    return { success: true, balance: 0 };
  });
}

module.exports = {
  listTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getBalance,
  getSpending,
  deleteAllTransactions,
  deleteExpenseTransactions,
  resetBalance,
};

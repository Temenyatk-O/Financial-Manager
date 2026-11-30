const { withTransaction } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');
const balanceRepository = require('../repositories/balanceRepository');
const categoryRepository = require('../repositories/categoryRepository');
const recurringRepository = require('../repositories/recurringRepository');
const transactionRepository = require('../repositories/transactionRepository');

const MAX_MATERIALIZE_PER_RULE = 60;

function todayUtcString() {
  return new Date().toISOString().slice(0, 10);
}

function advanceDate(dateStr, frequency) {
  const [year, month, day] = dateStr.split('-').map(Number);

  if (frequency === 'weekly') {
    const dt = new Date(Date.UTC(year, month - 1, day + 7));
    return dt.toISOString().slice(0, 10);
  }

  if (frequency === 'monthly') {
    const targetMonthIndex = month; // 0-indexed next month = month
    const lastDayOfTargetMonth = new Date(Date.UTC(year, targetMonthIndex + 1, 0)).getUTCDate();
    const clampedDay = Math.min(day, lastDayOfTargetMonth);
    const dt = new Date(Date.UTC(year, targetMonthIndex, clampedDay));
    return dt.toISOString().slice(0, 10);
  }

  // yearly
  const targetYear = year + 1;
  const lastDayOfMonth = new Date(Date.UTC(targetYear, month, 0)).getUTCDate();
  const clampedDay = Math.min(day, lastDayOfMonth);
  const dt = new Date(Date.UTC(targetYear, month - 1, clampedDay));
  return dt.toISOString().slice(0, 10);
}

async function materializeDueForUser(userId) {
  const todayStr = todayUtcString();

  return withTransaction(async (conn) => {
    const dueRules = await recurringRepository.findDueByUserForUpdate(userId, todayStr, conn);
    let materializedCount = 0;

    for (const rule of dueRules) {
      let nextDate = rule.nextRunDate;
      let iterations = 0;

      while (nextDate <= todayStr && iterations < MAX_MATERIALIZE_PER_RULE) {
        await transactionRepository.create(
          {
            userId,
            categoryId: rule.categoryId,
            amount: rule.amount,
            description: rule.description,
            date: nextDate,
          },
          conn
        );

        const delta = rule.type === 'income' ? rule.amount : -rule.amount;
        await balanceRepository.applyDelta(userId, delta, conn);

        nextDate = advanceDate(nextDate, rule.frequency);
        iterations += 1;
        materializedCount += 1;
      }

      if (iterations > 0) {
        await recurringRepository.updateByIdAndUser(rule.id, userId, { nextRunDate: nextDate }, conn);
      }
    }

    return materializedCount;
  });
}

async function listRecurring(userId) {
  await materializeDueForUser(userId);
  const items = await recurringRepository.findAllByUser(userId);
  return { items };
}

async function createRecurring(userId, payload) {
  const category = await categoryRepository.findAccessibleById(payload.categoryId, userId);
  if (!category) {
    throw new AppError(404, 'NOT_FOUND', 'Category not found');
  }

  const created = await recurringRepository.create({ userId, ...payload });
  if (created.active && created.nextRunDate <= todayUtcString()) {
    await materializeDueForUser(userId);
    const refreshed = await recurringRepository.findByIdAndUser(created.id, userId);
    return { item: refreshed };
  }

  return { item: created };
}

async function updateRecurring(userId, ruleId, fields) {
  if (fields.categoryId !== undefined) {
    const category = await categoryRepository.findAccessibleById(fields.categoryId, userId);
    if (!category) {
      throw new AppError(404, 'NOT_FOUND', 'Category not found');
    }
  }

  const item = await recurringRepository.updateByIdAndUser(ruleId, userId, fields);
  if (!item) {
    throw new AppError(404, 'NOT_FOUND', 'Recurring rule not found');
  }
  return { item };
}

async function deleteRecurring(userId, ruleId) {
  const deleted = await recurringRepository.deleteByIdAndUser(ruleId, userId);
  if (!deleted) {
    throw new AppError(404, 'NOT_FOUND', 'Recurring rule not found');
  }
  return { success: true };
}

module.exports = {
  materializeDueForUser,
  listRecurring,
  createRecurring,
  updateRecurring,
  deleteRecurring,
};

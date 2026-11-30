const { withTransaction } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');
const categoryRepository = require('../repositories/categoryRepository');
const transactionRepository = require('../repositories/transactionRepository');
const balanceRepository = require('../repositories/balanceRepository');
const recurringService = require('./recurringService');
const { isValidIsoDate } = require('../validators/transactionValidators');

function sanitizeCsvCell(value) {
  if (value === null || value === undefined) {
    return '';
  }
  let str = String(value);
  if (/^[\s]*[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function parseCsvLine(line) {
  const cells = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    const next = line[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        current += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function parseCsvText(csvText, mapping = {}) {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0);

  if (lines.length < 2) {
    return [];
  }

  const rawHeaders = parseCsvLine(lines[0]).map((h) => h.trim());
  const rows = [];

  for (let i = 1; i < lines.length; i += 1) {
    const values = parseCsvLine(lines[i]);
    const rawObj = {};
    rawHeaders.forEach((header, idx) => {
      rawObj[header] = values[idx] !== undefined ? values[idx] : '';
    });

    const mapped = { ...rawObj };
    for (const [targetField, sourceHeader] of Object.entries(mapping)) {
      if (sourceHeader && rawObj[sourceHeader] !== undefined) {
        mapped[targetField] = rawObj[sourceHeader];
      }
    }
    rows.push(mapped);
  }

  return rows;
}

async function listTransactions(userId, query) {
  await recurringService.materializeDueForUser(userId);
  return transactionRepository.findPaginated(userId, query);
}

async function createTransaction(userId, { categoryId, amount, description, date }) {
  return withTransaction(async (conn) => {
    const category = await categoryRepository.findAccessibleById(categoryId, userId, conn);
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
      const targetCategory = await categoryRepository.findAccessibleById(fields.categoryId, userId, conn);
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
  await recurringService.materializeDueForUser(userId);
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

async function exportTransactionsCsv(userId, filters) {
  await recurringService.materializeDueForUser(userId);
  const rows = await transactionRepository.findAllForExport(userId, filters);

  const header = 'id,date,type,category,amount,description';
  const lines = rows.map((row) =>
    [
      sanitizeCsvCell(row.id),
      sanitizeCsvCell(String(row.date).slice(0, 10)),
      sanitizeCsvCell(row.type),
      sanitizeCsvCell(row.categoryName),
      sanitizeCsvCell(row.amount.toFixed(2)),
      sanitizeCsvCell(row.description ?? ''),
    ].join(',')
  );

  return [header, ...lines].join('\n');
}

async function importTransactions(userId, { csvText, rows: inputRows, mapping = {}, dryRun = false }) {
  const rawRows = Array.isArray(inputRows) ? inputRows : parseCsvText(csvText || '', mapping);
  const errors = [];
  const validRows = [];

  for (let i = 0; i < rawRows.length; i += 1) {
    const row = rawRows[i] || {};
    const rowNum = i + 1;

    const dateVal = String(row.date ?? row.Date ?? '').trim();
    const amountVal = Number(row.amount ?? row.Amount);
    const descriptionVal =
      row.description ?? row.Description ?? null;
    const rawCategoryId = row.categoryId ?? row.category_id;
    const rawCategoryName = String(row.category ?? row.Category ?? row.categoryName ?? '').trim();

    if (!isValidIsoDate(dateVal)) {
      errors.push({ path: `rows.${rowNum}.date`, message: `Row ${rowNum}: invalid date "${dateVal}"`, code: 'INVALID_DATE' });
      continue;
    }

    if (!Number.isFinite(amountVal) || amountVal <= 0 || amountVal > 99999999.99) {
      errors.push({ path: `rows.${rowNum}.amount`, message: `Row ${rowNum}: amount must be > 0`, code: 'INVALID_AMOUNT' });
      continue;
    }

    let category = null;
    if (rawCategoryId !== undefined && rawCategoryId !== null && rawCategoryId !== '') {
      const catIdNum = Number(rawCategoryId);
      if (Number.isInteger(catIdNum) && catIdNum > 0) {
        category = await categoryRepository.findAccessibleById(catIdNum, userId);
      }
    } else if (rawCategoryName) {
      category = await categoryRepository.findAccessibleByName(rawCategoryName, userId);
    }

    if (!category) {
      errors.push({
        path: `rows.${rowNum}.category`,
        message: `Row ${rowNum}: category not found or inaccessible`,
        code: 'INVALID_CATEGORY',
      });
      continue;
    }

    validRows.push({
      categoryId: category.id,
      categoryName: category.name,
      type: category.type,
      amount: Number(amountVal.toFixed(2)),
      description: descriptionVal !== null && String(descriptionVal).trim() ? String(descriptionVal).trim().slice(0, 255) : null,
      date: dateVal,
    });
  }

  if (dryRun) {
    return {
      dryRun: true,
      totalRows: rawRows.length,
      validCount: validRows.length,
      invalidCount: errors.length,
      errors,
      preview: validRows.slice(0, 20),
    };
  }

  if (errors.length > 0 || validRows.length === 0) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      validRows.length === 0 && errors.length === 0
        ? 'No rows found to import'
        : 'CSV import validation failed',
      errors
    );
  }

  return withTransaction(async (conn) => {
    const items = [];
    let totalDelta = 0;

    for (const row of validRows) {
      const created = await transactionRepository.create(
        {
          userId,
          categoryId: row.categoryId,
          amount: row.amount,
          description: row.description,
          date: row.date,
        },
        conn
      );
      items.push(created);
      totalDelta += row.type === 'income' ? row.amount : -row.amount;
    }

    const balance = await balanceRepository.applyDelta(userId, Number(totalDelta.toFixed(2)), conn);
    return {
      success: true,
      importedCount: items.length,
      balance,
      items,
    };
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
  exportTransactionsCsv,
  importTransactions,
};

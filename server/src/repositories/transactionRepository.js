const { getPool } = require('../config/db');

const SORT_ALLOWLIST = {
  date_desc: 't.date DESC, t.created_at DESC, t.id DESC',
  date_asc: 't.date ASC, t.created_at ASC, t.id ASC',
  amount_desc: 't.amount DESC, t.date DESC, t.id DESC',
  amount_asc: 't.amount ASC, t.date DESC, t.id DESC',
};

function escapeLike(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

function mapTransaction(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    categoryId: row.category_id,
    categoryName: row.category_name,
    type: row.category_type,
    amount: Number(row.amount),
    description: row.description,
    date: row.date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function findPaginated(userId, filters, conn = getPool()) {
  const {
    page = 1,
    pageSize = 20,
    type,
    categoryId,
    startDate,
    endDate,
    search,
    sort = 'date_desc',
  } = filters;

  const whereClauses = ['t.user_id = ?'];
  const params = [userId];

  if (type) {
    whereClauses.push('c.type = ?');
    params.push(type);
  }
  if (categoryId) {
    whereClauses.push('t.category_id = ?');
    params.push(categoryId);
  }
  if (startDate) {
    whereClauses.push('t.date >= ?');
    params.push(startDate);
  }
  if (endDate) {
    whereClauses.push('t.date <= ?');
    params.push(endDate);
  }
  if (search) {
    const pattern = `%${escapeLike(search)}%`;
    whereClauses.push('(t.description LIKE ? OR c.name LIKE ?)');
    params.push(pattern, pattern);
  }

  const whereSql = whereClauses.join(' AND ');
  const orderBySql = SORT_ALLOWLIST[sort] || SORT_ALLOWLIST.date_desc;

  const [countRows] = await conn.query(
    `SELECT COUNT(*) AS totalCount
     FROM transactions t
     JOIN categories c ON t.category_id = c.id
     WHERE ${whereSql}`,
    params
  );
  const totalCount = Number(countRows[0]?.totalCount || 0);

  const offset = (page - 1) * pageSize;
  const [rows] = await conn.query(
    `SELECT t.id, t.user_id, t.category_id, t.amount, t.description, t.date,
            t.created_at, t.updated_at, c.name AS category_name, c.type AS category_type
     FROM transactions t
     JOIN categories c ON t.category_id = c.id
     WHERE ${whereSql}
     ORDER BY ${orderBySql}
     LIMIT ? OFFSET ?`,
    [...params, Number(pageSize), Number(offset)]
  );

  return {
    items: rows.map(mapTransaction),
    page,
    pageSize,
    totalCount,
  };
}

async function findByIdAndUser(id, userId, conn = getPool()) {
  const [rows] = await conn.query(
    `SELECT t.id, t.user_id, t.category_id, t.amount, t.description, t.date,
            t.created_at, t.updated_at, c.name AS category_name, c.type AS category_type
     FROM transactions t
     JOIN categories c ON t.category_id = c.id
     WHERE t.id = ? AND t.user_id = ?
     LIMIT 1`,
    [id, userId]
  );
  return mapTransaction(rows[0]);
}

async function findByIdAndUserForUpdate(id, userId, conn) {
  const [rows] = await conn.query(
    `SELECT t.id, t.user_id, t.category_id, t.amount, t.description, t.date,
            t.created_at, t.updated_at, c.name AS category_name, c.type AS category_type
     FROM transactions t
     JOIN categories c ON t.category_id = c.id
     WHERE t.id = ? AND t.user_id = ?
     LIMIT 1
     FOR UPDATE`,
    [id, userId]
  );
  return mapTransaction(rows[0]);
}

async function create({ userId, categoryId, amount, description, date }, conn) {
  const [result] = await conn.query(
    `INSERT INTO transactions (user_id, category_id, amount, description, date)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, categoryId, amount, description ?? null, date]
  );
  return findByIdAndUser(result.insertId, userId, conn);
}

async function updateByIdAndUser(id, userId, fields, conn) {
  const sets = [];
  const params = [];

  if (fields.categoryId !== undefined) {
    sets.push('category_id = ?');
    params.push(fields.categoryId);
  }
  if (fields.amount !== undefined) {
    sets.push('amount = ?');
    params.push(fields.amount);
  }
  if (fields.description !== undefined) {
    sets.push('description = ?');
    params.push(fields.description);
  }
  if (fields.date !== undefined) {
    sets.push('date = ?');
    params.push(fields.date);
  }

  if (sets.length === 0) {
    return findByIdAndUser(id, userId, conn);
  }

  params.push(id, userId);
  await conn.query(
    `UPDATE transactions SET ${sets.join(', ')} WHERE id = ? AND user_id = ?`,
    params
  );
  return findByIdAndUser(id, userId, conn);
}

async function deleteByIdAndUser(id, userId, conn) {
  const [result] = await conn.query(
    'DELETE FROM transactions WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return result.affectedRows > 0;
}

async function deleteAllByUser(userId, conn) {
  const [result] = await conn.query('DELETE FROM transactions WHERE user_id = ?', [userId]);
  return result.affectedRows;
}

async function sumExpensesByUserForUpdate(userId, conn) {
  const [rows] = await conn.query(
    `SELECT COALESCE(SUM(t.amount), 0) AS total_expenses
     FROM transactions t
     JOIN categories c ON t.category_id = c.id
     WHERE t.user_id = ? AND c.type = 'expense'
     FOR UPDATE`,
    [userId]
  );
  return Number(rows[0]?.total_expenses || 0);
}

async function deleteExpensesByUser(userId, conn) {
  const [result] = await conn.query(
    `DELETE FROM transactions
     WHERE user_id = ?
       AND category_id IN (SELECT id FROM categories WHERE type = 'expense')`,
    [userId]
  );
  return result.affectedRows;
}

async function getSpendingBreakdown(userId, { startDate, endDate } = {}, conn = getPool()) {
  const whereClauses = ['t.user_id = ?', "c.type = 'expense'"];
  const params = [userId];

  if (startDate) {
    whereClauses.push('t.date >= ?');
    params.push(startDate);
  }
  if (endDate) {
    whereClauses.push('t.date <= ?');
    params.push(endDate);
  }

  const [rows] = await conn.query(
    `SELECT c.id AS categoryId, c.name AS categoryName, COALESCE(SUM(t.amount), 0) AS total
     FROM transactions t
     JOIN categories c ON t.category_id = c.id
     WHERE ${whereClauses.join(' AND ')}
     GROUP BY c.id, c.name
     ORDER BY total DESC, c.name ASC`,
    params
  );

  return rows.map((row) => ({
    categoryId: row.categoryId,
    categoryName: row.categoryName,
    total: Number(row.total),
  }));
}

async function findAllForExport(userId, filters = {}, conn = getPool()) {
  const { type, categoryId, startDate, endDate, search } = filters;

  const whereClauses = ['t.user_id = ?'];
  const params = [userId];

  if (type) {
    whereClauses.push('c.type = ?');
    params.push(type);
  }
  if (categoryId) {
    whereClauses.push('t.category_id = ?');
    params.push(categoryId);
  }
  if (startDate) {
    whereClauses.push('t.date >= ?');
    params.push(startDate);
  }
  if (endDate) {
    whereClauses.push('t.date <= ?');
    params.push(endDate);
  }
  if (search) {
    const pattern = `%${escapeLike(search)}%`;
    whereClauses.push('(t.description LIKE ? OR c.name LIKE ?)');
    params.push(pattern, pattern);
  }

  const [rows] = await conn.query(
    `SELECT t.id, t.user_id, t.category_id, t.amount, t.description, t.date,
            t.created_at, t.updated_at, c.name AS category_name, c.type AS category_type
     FROM transactions t
     JOIN categories c ON t.category_id = c.id
     WHERE ${whereClauses.join(' AND ')}
     ORDER BY t.date DESC, t.id DESC`,
    params
  );

  return rows.map(mapTransaction);
}

module.exports = {
  findPaginated,
  findAllForExport,
  findByIdAndUser,
  findByIdAndUserForUpdate,
  create,
  updateByIdAndUser,
  deleteByIdAndUser,
  deleteAllByUser,
  sumExpensesByUserForUpdate,
  deleteExpensesByUser,
  getSpendingBreakdown,
};

const { getPool } = require('../config/db');

function mapCategory(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    userId: row.user_id ?? null,
    isCustom: row.user_id !== null && row.user_id !== undefined,
  };
}

async function findAll({ type, userId = null } = {}, conn = getPool()) {
  const whereClauses = [];
  const params = [];

  if (userId) {
    whereClauses.push('(user_id IS NULL OR user_id = ?)');
    params.push(userId);
  } else {
    whereClauses.push('user_id IS NULL');
  }

  if (type) {
    whereClauses.push('type = ?');
    params.push(type);
  }

  const sql = `SELECT id, user_id, name, type FROM categories WHERE ${whereClauses.join(' AND ')} ORDER BY type ASC, name ASC`;
  const [rows] = await conn.query(sql, params);
  return rows.map(mapCategory);
}

async function findById(id, conn = getPool()) {
  const [rows] = await conn.query(
    'SELECT id, user_id, name, type FROM categories WHERE id = ? LIMIT 1',
    [id]
  );
  return mapCategory(rows[0]);
}

async function findAccessibleById(id, userId, conn = getPool()) {
  const [rows] = await conn.query(
    'SELECT id, user_id, name, type FROM categories WHERE id = ? AND (user_id IS NULL OR user_id = ?) LIMIT 1',
    [id, userId]
  );
  return mapCategory(rows[0]);
}

async function findAccessibleByName(name, userId, conn = getPool()) {
  const [rows] = await conn.query(
    `SELECT id, user_id, name, type
     FROM categories
     WHERE LOWER(name) = LOWER(?) AND (user_id IS NULL OR user_id = ?)
     ORDER BY user_id DESC
     LIMIT 1`,
    [name, userId]
  );
  return mapCategory(rows[0]);
}

async function findDuplicateForUser({ name, type, userId, excludeId = null }, conn = getPool()) {
  const params = [name, type, userId];
  let sql = `SELECT id FROM categories WHERE LOWER(name) = LOWER(?) AND type = ? AND (user_id IS NULL OR user_id = ?)`;
  if (excludeId !== null) {
    sql += ' AND id != ?';
    params.push(excludeId);
  }
  sql += ' LIMIT 1';
  const [rows] = await conn.query(sql, params);
  return rows[0] || null;
}

async function create({ userId, name, type }, conn = getPool()) {
  const [result] = await conn.query(
    'INSERT INTO categories (user_id, name, type) VALUES (?, ?, ?)',
    [userId, name, type]
  );
  return findById(result.insertId, conn);
}

async function updateById(id, fields, conn = getPool()) {
  const sets = [];
  const params = [];
  if (fields.name !== undefined) {
    sets.push('name = ?');
    params.push(fields.name);
  }
  if (fields.type !== undefined) {
    sets.push('type = ?');
    params.push(fields.type);
  }
  if (sets.length === 0) {
    return findById(id, conn);
  }
  params.push(id);
  await conn.query(`UPDATE categories SET ${sets.join(', ')} WHERE id = ?`, params);
  return findById(id, conn);
}

async function countReferences(id, conn = getPool()) {
  const [[txRow]] = await conn.query(
    'SELECT COUNT(*) AS cnt FROM transactions WHERE category_id = ?',
    [id]
  );
  const [[budgetRow]] = await conn.query(
    'SELECT COUNT(*) AS cnt FROM budgets WHERE category_id = ?',
    [id]
  );
  const [[recRow]] = await conn.query(
    'SELECT COUNT(*) AS cnt FROM recurring_transactions WHERE category_id = ?',
    [id]
  );
  return Number(txRow.cnt) + Number(budgetRow.cnt) + Number(recRow.cnt);
}

async function deleteById(id, conn = getPool()) {
  const [result] = await conn.query('DELETE FROM categories WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = {
  findAll,
  findById,
  findAccessibleById,
  findAccessibleByName,
  findDuplicateForUser,
  create,
  updateById,
  countReferences,
  deleteById,
};

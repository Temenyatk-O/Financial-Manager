const { getPool } = require('../config/db');

function mapRecurring(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    categoryId: row.category_id,
    categoryName: row.category_name,
    type: row.category_type,
    amount: Number(row.amount),
    description: row.description,
    frequency: row.frequency,
    nextRunDate: String(row.next_run_date).slice(0, 10),
    active: Boolean(row.active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function findAllByUser(userId, conn = getPool()) {
  const [rows] = await conn.query(
    `SELECT r.id, r.user_id, r.category_id, c.name AS category_name, c.type AS category_type,
            r.amount, r.description, r.frequency, r.next_run_date, r.active, r.created_at, r.updated_at
     FROM recurring_transactions r
     JOIN categories c ON r.category_id = c.id
     WHERE r.user_id = ?
     ORDER BY r.active DESC, r.next_run_date ASC, r.id DESC`,
    [userId]
  );
  return rows.map(mapRecurring);
}

async function findByIdAndUser(id, userId, conn = getPool()) {
  const [rows] = await conn.query(
    `SELECT r.id, r.user_id, r.category_id, c.name AS category_name, c.type AS category_type,
            r.amount, r.description, r.frequency, r.next_run_date, r.active, r.created_at, r.updated_at
     FROM recurring_transactions r
     JOIN categories c ON r.category_id = c.id
     WHERE r.id = ? AND r.user_id = ?
     LIMIT 1`,
    [id, userId]
  );
  return mapRecurring(rows[0]);
}

async function findDueByUserForUpdate(userId, todayStr, conn) {
  const [rows] = await conn.query(
    `SELECT r.id, r.user_id, r.category_id, c.name AS category_name, c.type AS category_type,
            r.amount, r.description, r.frequency, r.next_run_date, r.active, r.created_at, r.updated_at
     FROM recurring_transactions r
     JOIN categories c ON r.category_id = c.id
     WHERE r.user_id = ? AND r.active = 1 AND r.next_run_date <= ?
     ORDER BY r.next_run_date ASC, r.id ASC
     FOR UPDATE`,
    [userId, todayStr]
  );
  return rows.map(mapRecurring);
}

async function create({ userId, categoryId, amount, description, frequency, nextRunDate, active }, conn = getPool()) {
  const [result] = await conn.query(
    `INSERT INTO recurring_transactions (user_id, category_id, amount, description, frequency, next_run_date, active)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [userId, categoryId, amount, description ?? null, frequency, nextRunDate, active ? 1 : 0]
  );
  return findByIdAndUser(result.insertId, userId, conn);
}

async function updateByIdAndUser(id, userId, fields, conn = getPool()) {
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
  if (fields.frequency !== undefined) {
    sets.push('frequency = ?');
    params.push(fields.frequency);
  }
  if (fields.nextRunDate !== undefined) {
    sets.push('next_run_date = ?');
    params.push(fields.nextRunDate);
  }
  if (fields.active !== undefined) {
    sets.push('active = ?');
    params.push(fields.active ? 1 : 0);
  }

  if (sets.length === 0) {
    return findByIdAndUser(id, userId, conn);
  }

  params.push(id, userId);
  const [result] = await conn.query(
    `UPDATE recurring_transactions SET ${sets.join(', ')} WHERE id = ? AND user_id = ?`,
    params
  );
  if (result.affectedRows === 0) {
    return null;
  }
  return findByIdAndUser(id, userId, conn);
}

async function deleteByIdAndUser(id, userId, conn = getPool()) {
  const [result] = await conn.query(
    'DELETE FROM recurring_transactions WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return result.affectedRows > 0;
}

module.exports = {
  findAllByUser,
  findByIdAndUser,
  findDueByUserForUpdate,
  create,
  updateByIdAndUser,
  deleteByIdAndUser,
};

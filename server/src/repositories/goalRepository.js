const { getPool } = require('../config/db');

function mapGoal(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    targetAmount: Number(row.target_amount),
    currentAmount: Number(row.current_amount),
    monthlyContribution: row.monthly_contribution === null ? null : Number(row.monthly_contribution),
    deadline: row.deadline,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function findAllByUser(userId, conn = getPool()) {
  const [rows] = await conn.query(
    `SELECT id, user_id, name, target_amount, current_amount, monthly_contribution, deadline, created_at, updated_at
     FROM goals
     WHERE user_id = ?
     ORDER BY created_at DESC, id DESC`,
    [userId]
  );
  return rows.map(mapGoal);
}

async function findByIdAndUser(id, userId, conn = getPool()) {
  const [rows] = await conn.query(
    `SELECT id, user_id, name, target_amount, current_amount, monthly_contribution, deadline, created_at, updated_at
     FROM goals
     WHERE id = ? AND user_id = ?
     LIMIT 1`,
    [id, userId]
  );
  return mapGoal(rows[0]);
}

async function create({ userId, name, targetAmount, currentAmount, monthlyContribution, deadline }, conn = getPool()) {
  const [result] = await conn.query(
    `INSERT INTO goals (user_id, name, target_amount, current_amount, monthly_contribution, deadline)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, name, targetAmount, currentAmount, monthlyContribution, deadline]
  );
  return findByIdAndUser(result.insertId, userId, conn);
}

async function updateByIdAndUser(id, userId, fields, conn = getPool()) {
  const sets = [];
  const params = [];

  if (fields.name !== undefined) {
    sets.push('name = ?');
    params.push(fields.name);
  }
  if (fields.targetAmount !== undefined) {
    sets.push('target_amount = ?');
    params.push(fields.targetAmount);
  }
  if (fields.currentAmount !== undefined) {
    sets.push('current_amount = ?');
    params.push(fields.currentAmount);
  }
  if (fields.monthlyContribution !== undefined) {
    sets.push('monthly_contribution = ?');
    params.push(fields.monthlyContribution);
  }
  if (fields.deadline !== undefined) {
    sets.push('deadline = ?');
    params.push(fields.deadline);
  }

  if (sets.length === 0) {
    return findByIdAndUser(id, userId, conn);
  }

  params.push(id, userId);
  const [result] = await conn.query(
    `UPDATE goals SET ${sets.join(', ')} WHERE id = ? AND user_id = ?`,
    params
  );
  if (result.affectedRows === 0) {
    return null;
  }
  return findByIdAndUser(id, userId, conn);
}

async function deleteByIdAndUser(id, userId, conn = getPool()) {
  const [result] = await conn.query(
    'DELETE FROM goals WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return result.affectedRows > 0;
}

async function deleteAllByUser(userId, conn = getPool()) {
  const [result] = await conn.query('DELETE FROM goals WHERE user_id = ?', [userId]);
  return result.affectedRows;
}

async function findByIdAndUserForUpdate(id, userId, conn) {
  const [rows] = await conn.query(
    `SELECT id, user_id, name, target_amount, current_amount, monthly_contribution, deadline, created_at, updated_at
     FROM goals
     WHERE id = ? AND user_id = ?
     LIMIT 1
     FOR UPDATE`,
    [id, userId]
  );
  return mapGoal(rows[0]);
}

async function incrementCurrentAmount(id, userId, amount, conn) {
  await conn.query(
    'UPDATE goals SET current_amount = current_amount + ? WHERE id = ? AND user_id = ?',
    [amount, id, userId]
  );
  return findByIdAndUser(id, userId, conn);
}

module.exports = {
  findAllByUser,
  findByIdAndUser,
  findByIdAndUserForUpdate,
  create,
  updateByIdAndUser,
  incrementCurrentAmount,
  deleteByIdAndUser,
  deleteAllByUser,
};

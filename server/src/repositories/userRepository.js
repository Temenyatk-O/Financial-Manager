const { getPool } = require('../config/db');

function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    currency: row.currency ?? 'USD',
    created_at: row.created_at,
    createdAt: row.created_at,
  };
}

async function findByEmail(email, conn = getPool()) {
  const [rows] = await conn.query(
    'SELECT id, name, email, currency, password_hash, created_at FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] || null;
}

async function findById(id, conn = getPool()) {
  const [rows] = await conn.query(
    'SELECT id, name, email, currency, created_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return mapUser(rows[0]);
}

async function findByIdWithPassword(id, conn = getPool()) {
  const [rows] = await conn.query(
    'SELECT id, name, email, currency, password_hash, created_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] || null;
}

async function create({ name, email, passwordHash, currency = 'USD' }, conn = getPool()) {
  const [result] = await conn.query(
    'INSERT INTO users (name, email, currency, password_hash) VALUES (?, ?, ?, ?)',
    [name, email, currency, passwordHash]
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
  if (fields.currency !== undefined) {
    sets.push('currency = ?');
    params.push(fields.currency);
  }

  if (sets.length === 0) {
    return findById(id, conn);
  }

  params.push(id);
  await conn.query(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`, params);
  return findById(id, conn);
}

async function updatePasswordById(id, passwordHash, conn = getPool()) {
  await conn.query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, id]);
}

module.exports = {
  findByEmail,
  findById,
  findByIdWithPassword,
  create,
  updateById,
  updatePasswordById,
};

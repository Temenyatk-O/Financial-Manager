const { getPool } = require('../config/db');

function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    currency: row.currency ?? 'USD',
    createdAt: row.created_at,
  };
}

async function findByEmail(email, conn = getPool()) {
  const [rows] = await conn.query(
    'SELECT id, name, email, password_hash, created_at FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] || null;
}

async function findById(id, conn = getPool()) {
  const [rows] = await conn.query(
    'SELECT id, name, email, created_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return mapUser(rows[0]);
}

async function create({ name, email, passwordHash }, conn = getPool()) {
  const [result] = await conn.query(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    [name, email, passwordHash]
  );
  return findById(result.insertId, conn);
}

module.exports = {
  findByEmail,
  findById,
  create,
};

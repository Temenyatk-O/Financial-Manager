const { getPool } = require('../config/db');

function mapCategory(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    type: row.type,
  };
}

async function findAll({ type } = {}, conn = getPool()) {
  const params = [];
  let sql = 'SELECT id, name, type FROM categories';
  if (type) {
    sql += ' WHERE type = ?';
    params.push(type);
  }
  sql += ' ORDER BY type ASC, name ASC';
  const [rows] = await conn.query(sql, params);
  return rows.map(mapCategory);
}

async function findById(id, conn = getPool()) {
  const [rows] = await conn.query(
    'SELECT id, name, type FROM categories WHERE id = ? LIMIT 1',
    [id]
  );
  return mapCategory(rows[0]);
}

async function create({ name, type }, conn = getPool()) {
  const [result] = await conn.query(
    'INSERT INTO categories (name, type) VALUES (?, ?)',
    [name, type]
  );
  return findById(result.insertId, conn);
}

module.exports = {
  findAll,
  findById,
  create,
};

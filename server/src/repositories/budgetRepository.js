const { getPool } = require('../config/db');

function computeStatus(spent, monthlyLimit) {
  const percentage = monthlyLimit > 0 ? Number(((spent / monthlyLimit) * 100).toFixed(2)) : 0;
  let status = 'On Track';
  if (spent > monthlyLimit) {
    status = 'Over Budget';
  } else if (percentage >= 80) {
    status = '80% Warning';
  }
  return { percentage, status };
}

function mapBudget(row) {
  if (!row) return null;
  const monthlyLimit = Number(row.monthly_limit);
  const spent = Number(row.spent || 0);
  const { percentage, status } = computeStatus(spent, monthlyLimit);

  return {
    id: row.id,
    userId: row.user_id,
    categoryId: row.category_id,
    categoryName: row.category_name,
    monthYear: row.month_year,
    monthlyLimit,
    spent,
    percentage,
    status,
  };
}

async function findByUserAndMonth(userId, monthYear, conn = getPool()) {
  const [rows] = await conn.query(
    `SELECT b.id, b.user_id, b.category_id, c.name AS category_name, b.month_year, b.monthly_limit,
            COALESCE((
              SELECT SUM(t.amount)
              FROM transactions t
              WHERE t.user_id = b.user_id
                AND t.category_id = b.category_id
                AND DATE_FORMAT(t.date, '%Y-%m') = b.month_year
            ), 0) AS spent
     FROM budgets b
     JOIN categories c ON b.category_id = c.id
     WHERE b.user_id = ? AND b.month_year = ?
     ORDER BY c.name ASC`,
    [userId, monthYear]
  );
  return rows.map(mapBudget);
}

async function findOneByUserCategoryMonth(userId, categoryId, monthYear, conn = getPool()) {
  const [rows] = await conn.query(
    `SELECT b.id, b.user_id, b.category_id, c.name AS category_name, b.month_year, b.monthly_limit,
            COALESCE((
              SELECT SUM(t.amount)
              FROM transactions t
              WHERE t.user_id = b.user_id
                AND t.category_id = b.category_id
                AND DATE_FORMAT(t.date, '%Y-%m') = b.month_year
            ), 0) AS spent
     FROM budgets b
     JOIN categories c ON b.category_id = c.id
     WHERE b.user_id = ? AND b.category_id = ? AND b.month_year = ?
     LIMIT 1`,
    [userId, categoryId, monthYear]
  );
  return mapBudget(rows[0]);
}

async function upsert({ userId, categoryId, monthlyLimit, monthYear }, conn = getPool()) {
  await conn.query(
    `INSERT INTO budgets (user_id, category_id, monthly_limit, month_year)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE monthly_limit = VALUES(monthly_limit)`,
    [userId, categoryId, monthlyLimit, monthYear]
  );
  return findOneByUserCategoryMonth(userId, categoryId, monthYear, conn);
}

module.exports = {
  findByUserAndMonth,
  upsert,
};

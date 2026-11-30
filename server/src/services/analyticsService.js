const { getPool } = require('../config/db');

function getRecentMonths(count) {
  const now = new Date();
  const year = now.getUTCFullYear();
  const monthIndex = now.getUTCMonth(); // 0..11

  const months = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const dt = new Date(Date.UTC(year, monthIndex - i, 1));
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    months.push(`${y}-${m}`);
  }
  return months;
}

async function getMonthlyAnalytics(userId, { months = 6 } = {}) {
  const monthKeys = getRecentMonths(months);
  const startMonth = monthKeys[0];
  const startDate = `${startMonth}-01`;

  const [rows] = await getPool().query(
    `SELECT DATE_FORMAT(t.date, '%Y-%m') AS month, c.type AS type, COALESCE(SUM(t.amount), 0) AS total
     FROM transactions t
     JOIN categories c ON t.category_id = c.id
     WHERE t.user_id = ? AND t.date >= ?
     GROUP BY DATE_FORMAT(t.date, '%Y-%m'), c.type`,
    [userId, startDate]
  );

  const byMonth = new Map(monthKeys.map((m) => [m, { income: 0, expense: 0 }]));
  for (const row of rows) {
    const entry = byMonth.get(row.month);
    if (!entry) continue;
    if (row.type === 'income') {
      entry.income = Number(row.total);
    } else if (row.type === 'expense') {
      entry.expense = Number(row.total);
    }
  }

  let totalIncome = 0;
  let totalExpense = 0;

  const series = monthKeys.map((month) => {
    const { income, expense } = byMonth.get(month);
    totalIncome = Number((totalIncome + income).toFixed(2));
    totalExpense = Number((totalExpense + expense).toFixed(2));
    const net = Number((income - expense).toFixed(2));
    const savingsRate = income > 0 ? Number((((income - expense) / income) * 100).toFixed(2)) : 0;
    return { month, income, expense, net, savingsRate };
  });

  const net = Number((totalIncome - totalExpense).toFixed(2));
  const savingsRate =
    totalIncome > 0 ? Number((((totalIncome - totalExpense) / totalIncome) * 100).toFixed(2)) : 0;

  return {
    months: series,
    summary: {
      totalIncome,
      totalExpense,
      net,
      savingsRate,
    },
  };
}

module.exports = {
  getMonthlyAnalytics,
};

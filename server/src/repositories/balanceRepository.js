const { getPool } = require('../config/db');

async function getByUserId(userId, conn = getPool()) {
  const [rows] = await conn.query(
    'SELECT current_balance FROM balances WHERE user_id = ? LIMIT 1',
    [userId]
  );
  if (!rows[0]) {
    return 0;
  }
  return Number(rows[0].current_balance);
}

async function applyDelta(userId, delta, conn = getPool()) {
  const numericDelta = Number(delta);
  await conn.query(
    `INSERT INTO balances (user_id, current_balance)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE current_balance = current_balance + ?`,
    [userId, numericDelta, numericDelta]
  );
  return getByUserId(userId, conn);
}

async function setBalance(userId, amount, conn = getPool()) {
  const numericAmount = Number(amount);
  await conn.query(
    `INSERT INTO balances (user_id, current_balance)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE current_balance = ?`,
    [userId, numericAmount, numericAmount]
  );
  return getByUserId(userId, conn);
}

module.exports = {
  getByUserId,
  applyDelta,
  setBalance,
};

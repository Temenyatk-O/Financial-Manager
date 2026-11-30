const crypto = require('crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const { getPool, withTransaction } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');
const { JWT_ISSUER, JWT_AUDIENCE } = require('../middleware/authMiddleware');
const userRepository = require('../repositories/userRepository');
const balanceRepository = require('../repositories/balanceRepository');

const BCRYPT_COST = 12;

function signAuthToken(user) {
  return jwt.sign(
    {
      sub: String(user.id),
      email: user.email,
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    }
  );
}

async function register({ name, email, password }) {
  const existing = await userRepository.findByEmail(email);
  if (existing) {
    throw new AppError(409, 'CONFLICT', 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  const user = await withTransaction(async (conn) => {
    const createdUser = await userRepository.create({ name, email, passwordHash }, conn);
    await balanceRepository.setBalance(createdUser.id, 0, conn);
    return createdUser;
  });

  const token = signAuthToken(user);

  return {
    success: true,
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      currency: user.currency,
    },
  };
}

async function login({ email, password }) {
  const userRow = await userRepository.findByEmail(email);
  if (!userRow) {
    throw new AppError(401, 'UNAUTHORIZED', 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, userRow.password_hash);
  if (!isMatch) {
    throw new AppError(401, 'UNAUTHORIZED', 'Invalid email or password');
  }

  const user = {
    id: userRow.id,
    name: userRow.name,
    email: userRow.email,
    currency: userRow.currency ?? 'USD',
  };
  const token = signAuthToken(user);

  return {
    success: true,
    token,
    user,
  };
}

async function changePassword(userId, { currentPassword, newPassword }) {
  const userRow = await userRepository.findByIdWithPassword(userId);
  if (!userRow) {
    throw new AppError(404, 'NOT_FOUND', 'User not found');
  }

  const isMatch = await bcrypt.compare(currentPassword, userRow.password_hash);
  if (!isMatch) {
    throw new AppError(401, 'UNAUTHORIZED', 'Current password is incorrect');
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_COST);
  await userRepository.updatePasswordById(userId, passwordHash);

  return {
    success: true,
    message: 'Password changed successfully',
  };
}

async function forgotPassword({ email }) {
  const userRow = await userRepository.findByEmail(email);
  let rawToken = null;

  if (userRow) {
    rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    await getPool().query(
      `INSERT INTO password_resets (user_id, token_hash, expires_at)
       VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))`,
      [userRow.id, tokenHash]
    );

    if (env.NODE_ENV !== 'production') {
      console.info(`[auth] Dev password reset token for ${email}: ${rawToken}`);
    }
  }

  const response = {
    success: true,
    message: 'If that email exists, a password reset link has been generated.',
  };

  if (rawToken && env.NODE_ENV !== 'production') {
    response.resetToken = rawToken;
    response.devResetToken = rawToken;
  }

  return response;
}

async function resetPassword({ token, newPassword }) {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  await withTransaction(async (conn) => {
    const [rows] = await conn.query(
      `SELECT id, user_id
       FROM password_resets
       WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW()
       LIMIT 1
       FOR UPDATE`,
      [tokenHash]
    );

    const resetRow = rows[0];
    if (!resetRow) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid or expired reset token');
    }

    const passwordHash = await bcrypt.hash(newPassword, BCRYPT_COST);
    await userRepository.updatePasswordById(resetRow.user_id, passwordHash, conn);
    await conn.query('UPDATE password_resets SET used_at = NOW() WHERE id = ?', [resetRow.id]);
  });

  return {
    success: true,
    message: 'Password reset successful',
  };
}

module.exports = {
  register,
  login,
  changePassword,
  forgotPassword,
  resetPassword,
};

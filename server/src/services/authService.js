const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const { withTransaction } = require('../config/db');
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

module.exports = {
  register,
  login,
};

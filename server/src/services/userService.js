const { AppError } = require('../middleware/errorHandler');
const userRepository = require('../repositories/userRepository');

async function getMe(userId) {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new AppError(404, 'NOT_FOUND', 'User not found');
  }
  return { user };
}

async function updateMe(userId, fields) {
  const user = await userRepository.updateById(userId, fields);
  if (!user) {
    throw new AppError(404, 'NOT_FOUND', 'User not found');
  }
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      currency: user.currency,
    },
  };
}

module.exports = {
  getMe,
  updateMe,
};

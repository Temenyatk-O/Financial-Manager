const userService = require('../services/userService');

async function getMe(req, res) {
  const result = await userService.getMe(req.user.id);
  res.status(200).json(result);
}

async function updateMe(req, res) {
  const result = await userService.updateMe(req.user.id, req.validated.body);
  res.status(200).json(result);
}

module.exports = {
  getMe,
  updateMe,
};

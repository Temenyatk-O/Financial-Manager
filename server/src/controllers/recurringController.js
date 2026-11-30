const recurringService = require('../services/recurringService');

async function listRecurring(req, res) {
  const result = await recurringService.listRecurring(req.user.id);
  res.status(200).json(result);
}

async function createRecurring(req, res) {
  const result = await recurringService.createRecurring(req.user.id, req.validated.body);
  res.status(201).json(result);
}

async function updateRecurring(req, res) {
  const result = await recurringService.updateRecurring(
    req.user.id,
    req.validated.params.id,
    req.validated.body
  );
  res.status(200).json(result);
}

async function deleteRecurring(req, res) {
  const result = await recurringService.deleteRecurring(req.user.id, req.validated.params.id);
  res.status(200).json(result);
}

module.exports = {
  listRecurring,
  createRecurring,
  updateRecurring,
  deleteRecurring,
};

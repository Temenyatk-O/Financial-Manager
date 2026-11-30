const transactionService = require('../services/transactionService');

async function listTransactions(req, res) {
  const result = await transactionService.listTransactions(req.user.id, req.validated.query);
  res.status(200).json(result);
}

async function createTransaction(req, res) {
  const result = await transactionService.createTransaction(req.user.id, req.validated.body);
  res.status(201).json(result);
}

async function updateTransaction(req, res) {
  const result = await transactionService.updateTransaction(
    req.user.id,
    req.validated.params.id,
    req.validated.body
  );
  res.status(200).json(result);
}

async function deleteTransaction(req, res) {
  const result = await transactionService.deleteTransaction(req.user.id, req.validated.params.id);
  res.status(200).json(result);
}

async function getBalance(req, res) {
  const result = await transactionService.getBalance(req.user.id);
  res.status(200).json(result);
}

async function getSpending(req, res) {
  const result = await transactionService.getSpending(req.user.id, req.validated.query);
  res.status(200).json(result);
}

async function deleteAllTransactions(req, res) {
  const result = await transactionService.deleteAllTransactions(req.user.id);
  res.status(200).json(result);
}

async function deleteExpenseTransactions(req, res) {
  const result = await transactionService.deleteExpenseTransactions(req.user.id);
  res.status(200).json(result);
}

async function resetBalance(req, res) {
  const result = await transactionService.resetBalance(req.user.id);
  res.status(200).json(result);
}

async function exportTransactions(req, res) {
  const csv = await transactionService.exportTransactionsCsv(req.user.id, req.validated.query);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="transactions.csv"');
  res.status(200).send(csv);
}

async function importTransactions(req, res) {
  const result = await transactionService.importTransactions(req.user.id, req.validated.body);
  res.status(result.dryRun ? 200 : 201).json(result);
}

module.exports = {
  listTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getBalance,
  getSpending,
  deleteAllTransactions,
  deleteExpenseTransactions,
  resetBalance,
  exportTransactions,
  importTransactions,
};

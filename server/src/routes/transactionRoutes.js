const express = require('express');
const transactionController = require('../controllers/transactionController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const {
  listTransactionsSchema,
  createTransactionSchema,
  transactionIdParamSchema,
  updateTransactionSchema,
  spendingQuerySchema,
  exportTransactionsSchema,
  importTransactionsSchema,
} = require('../validators/transactionValidators');

const router = express.Router();

router.use(requireAuth);

// Static routes must be registered before parameterized /:id routes
router.get('/balance', transactionController.getBalance);
router.put('/balance/reset', transactionController.resetBalance);
router.get('/spending', validate(spendingQuerySchema), transactionController.getSpending);
router.get('/export', validate(exportTransactionsSchema), transactionController.exportTransactions);
router.post('/import', validate(importTransactionsSchema), transactionController.importTransactions);
router.delete('/expenses', transactionController.deleteExpenseTransactions);

router.get('/', validate(listTransactionsSchema), transactionController.listTransactions);
router.post('/', validate(createTransactionSchema), transactionController.createTransaction);
router.delete('/', transactionController.deleteAllTransactions);

router.put('/:id', validate(updateTransactionSchema), transactionController.updateTransaction);
router.delete('/:id', validate(transactionIdParamSchema), transactionController.deleteTransaction);

module.exports = router;

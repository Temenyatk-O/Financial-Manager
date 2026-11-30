const express = require('express');
const budgetController = require('../controllers/budgetController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const { getBudgetsSchema, upsertBudgetSchema } = require('../validators/budgetValidators');

const router = express.Router();

router.use(requireAuth);
router.get('/', validate(getBudgetsSchema), budgetController.listBudgets);
router.put('/', validate(upsertBudgetSchema), budgetController.upsertBudget);

module.exports = router;

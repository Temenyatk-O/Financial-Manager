const express = require('express');
const recurringController = require('../controllers/recurringController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const {
  recurringIdParamSchema,
  createRecurringSchema,
  updateRecurringSchema,
} = require('../validators/recurringValidators');

const router = express.Router();

router.use(requireAuth);
router.get('/', recurringController.listRecurring);
router.post('/', validate(createRecurringSchema), recurringController.createRecurring);
router.patch('/:id', validate(updateRecurringSchema), recurringController.updateRecurring);
router.delete('/:id', validate(recurringIdParamSchema), recurringController.deleteRecurring);

module.exports = router;

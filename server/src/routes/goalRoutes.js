const express = require('express');
const goalController = require('../controllers/goalController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const {
  goalIdParamSchema,
  createGoalSchema,
  updateGoalSchema,
  contributeGoalSchema,
} = require('../validators/goalValidators');

const router = express.Router();

router.use(requireAuth);

router.get('/', goalController.listGoals);
router.post('/', validate(createGoalSchema), goalController.createGoal);
router.delete('/', goalController.deleteAllGoals);

router.put('/:id', validate(updateGoalSchema), goalController.updateGoal);
router.post('/:id/contribute', validate(contributeGoalSchema), goalController.contributeToGoal);
router.delete('/:id', validate(goalIdParamSchema), goalController.deleteGoal);

module.exports = router;

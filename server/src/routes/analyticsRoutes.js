const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const { monthlyAnalyticsSchema } = require('../validators/analyticsValidators');

const router = express.Router();

router.use(requireAuth);
router.get('/monthly', validate(monthlyAnalyticsSchema), analyticsController.getMonthly);

module.exports = router;

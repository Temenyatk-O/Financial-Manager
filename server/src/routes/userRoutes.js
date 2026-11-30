const express = require('express');
const userController = require('../controllers/userController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const { updateMeSchema } = require('../validators/userValidators');

const router = express.Router();

router.use(requireAuth);
router.get('/me', userController.getMe);
router.patch('/me', validate(updateMeSchema), userController.updateMe);

module.exports = router;

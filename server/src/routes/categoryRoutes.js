const express = require('express');
const categoryController = require('../controllers/categoryController');
const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const {
  listCategoriesSchema,
  categoryIdParamSchema,
  createCategorySchema,
  updateCategorySchema,
} = require('../validators/categoryValidators');

const router = express.Router();

router.get('/', optionalAuth, validate(listCategoriesSchema), categoryController.listCategories);
router.post('/', requireAuth, validate(createCategorySchema), categoryController.createCategory);
router.put('/:id', requireAuth, validate(updateCategorySchema), categoryController.updateCategory);
router.delete('/:id', requireAuth, validate(categoryIdParamSchema), categoryController.deleteCategory);

module.exports = router;

const categoryService = require('../services/categoryService');

async function listCategories(req, res) {
  const result = await categoryService.listCategories({
    type: req.validated.query.type,
    userId: req.user ? req.user.id : null,
  });
  res.status(200).json(result);
}

async function createCategory(req, res) {
  const result = await categoryService.createCategory(req.user.id, req.validated.body);
  res.status(201).json(result);
}

async function updateCategory(req, res) {
  const result = await categoryService.updateCategory(
    req.user.id,
    req.validated.params.id,
    req.validated.body
  );
  res.status(200).json(result);
}

async function deleteCategory(req, res) {
  const result = await categoryService.deleteCategory(req.user.id, req.validated.params.id);
  res.status(200).json(result);
}

module.exports = {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};

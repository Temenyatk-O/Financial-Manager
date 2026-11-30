const categoryService = require('../services/categoryService');

async function listCategories(req, res) {
  const result = await categoryService.listCategories(req.validated.query);
  res.status(200).json(result);
}

async function createCategory(req, res) {
  const result = await categoryService.createCategory(req.validated.body);
  res.status(201).json(result);
}

module.exports = {
  listCategories,
  createCategory,
};

const categoryRepository = require('../repositories/categoryRepository');

async function listCategories({ type } = {}) {
  const items = await categoryRepository.findAll({ type });
  return { items };
}

async function createCategory({ name, type }) {
  const category = await categoryRepository.create({ name, type });
  return { category };
}

module.exports = {
  listCategories,
  createCategory,
};

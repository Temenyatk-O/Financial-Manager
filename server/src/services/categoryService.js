const { AppError } = require('../middleware/errorHandler');
const categoryRepository = require('../repositories/categoryRepository');

async function listCategories({ type, userId } = {}) {
  const items = await categoryRepository.findAll({ type, userId });
  return { items };
}

async function createCategory(userId, { name, type }) {
  const duplicate = await categoryRepository.findDuplicateForUser({ name, type, userId });
  if (duplicate) {
    throw new AppError(409, 'CONFLICT', 'Category with this name and type already exists');
  }
  const category = await categoryRepository.create({ userId, name, type });
  return { category };
}

async function updateCategory(userId, categoryId, fields) {
  const existing = await categoryRepository.findById(categoryId);
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Category not found');
  }
  if (existing.userId === null) {
    throw new AppError(403, 'FORBIDDEN', 'Cannot modify global default category');
  }
  if (existing.userId !== userId) {
    throw new AppError(403, 'FORBIDDEN', 'You do not have permission to modify this category');
  }

  const nextName = fields.name !== undefined ? fields.name : existing.name;
  const nextType = fields.type !== undefined ? fields.type : existing.type;
  const duplicate = await categoryRepository.findDuplicateForUser({
    name: nextName,
    type: nextType,
    userId,
    excludeId: categoryId,
  });
  if (duplicate) {
    throw new AppError(409, 'CONFLICT', 'Category with this name and type already exists');
  }

  const category = await categoryRepository.updateById(categoryId, fields);
  return { category };
}

async function deleteCategory(userId, categoryId) {
  const existing = await categoryRepository.findById(categoryId);
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Category not found');
  }
  if (existing.userId === null) {
    throw new AppError(403, 'FORBIDDEN', 'Cannot delete global default category');
  }
  if (existing.userId !== userId) {
    throw new AppError(403, 'FORBIDDEN', 'You do not have permission to delete this category');
  }

  const refs = await categoryRepository.countReferences(categoryId);
  if (refs > 0) {
    throw new AppError(409, 'CONFLICT', 'Category is in use by existing records');
  }

  await categoryRepository.deleteById(categoryId);
  return { success: true };
}

module.exports = {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};

const { z } = require('zod');

const emptyToUndefined = (val) => (val === '' ? undefined : val);

const listCategoriesSchema = {
  query: z.object({
    type: z.preprocess(emptyToUndefined, z.enum(['income', 'expense']).optional()),
  }),
};

const createCategorySchema = {
  body: z.object({
    name: z
      .string()
      .trim()
      .min(1, 'Category name is required')
      .max(50, 'Category name must be at most 50 characters'),
    type: z.enum(['income', 'expense']),
  }),
};

module.exports = {
  listCategoriesSchema,
  createCategorySchema,
};

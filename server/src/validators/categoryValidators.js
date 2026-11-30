const { z } = require('zod');

const emptyToUndefined = (val) => (val === '' ? undefined : val);

const listCategoriesSchema = {
  query: z.object({
    type: z.preprocess(emptyToUndefined, z.enum(['income', 'expense']).optional()),
  }),
};

const categoryIdParamSchema = {
  params: z.object({
    id: z.coerce.number().int().positive('Category id must be a positive integer'),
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

const updateCategorySchema = {
  params: categoryIdParamSchema.params,
  body: z
    .object({
      name: z.string().trim().min(1).max(50).optional(),
      type: z.enum(['income', 'expense']).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
};

module.exports = {
  listCategoriesSchema,
  categoryIdParamSchema,
  createCategorySchema,
  updateCategorySchema,
};

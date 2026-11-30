const { z } = require('zod');
const { dateStringSchema } = require('./transactionValidators');

const emptyToNull = (val) => (val === '' ? null : val);

const recurringIdParamSchema = {
  params: z.object({
    id: z.coerce.number().int().positive('Recurring rule id must be a positive integer'),
  }),
};

const createRecurringSchema = {
  body: z.object({
    categoryId: z.coerce.number().int().positive('categoryId must be a positive integer'),
    amount: z.coerce
      .number()
      .finite()
      .positive('amount must be greater than 0')
      .max(99999999.99),
    description: z.preprocess(emptyToNull, z.string().trim().max(255).nullable().optional()),
    frequency: z.enum(['weekly', 'monthly', 'yearly']),
    nextRunDate: dateStringSchema,
    active: z.boolean().optional().default(true),
  }),
};

const updateRecurringSchema = {
  params: recurringIdParamSchema.params,
  body: z
    .object({
      categoryId: z.coerce.number().int().positive().optional(),
      amount: z.coerce.number().finite().positive().max(99999999.99).optional(),
      description: z.preprocess(emptyToNull, z.string().trim().max(255).nullable().optional()),
      frequency: z.enum(['weekly', 'monthly', 'yearly']).optional(),
      nextRunDate: dateStringSchema.optional(),
      active: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
};

module.exports = {
  recurringIdParamSchema,
  createRecurringSchema,
  updateRecurringSchema,
};

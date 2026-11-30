const { z } = require('zod');
const { dateStringSchema } = require('./transactionValidators');

const emptyOrUndefinedToNull = (val) => (val === '' || val === undefined ? null : val);
const emptyToNull = (val) => (val === '' ? null : val);

const goalIdParamSchema = {
  params: z.object({
    id: z.coerce.number().int().positive('Goal id must be a positive integer'),
  }),
};

const createGoalSchema = {
  body: z.object({
    name: z.string().trim().min(1, 'Goal name is required').max(100),
    targetAmount: z.coerce
      .number()
      .finite()
      .positive('targetAmount must be greater than 0')
      .max(9999999999.99),
    currentAmount: z.coerce
      .number()
      .finite()
      .min(0, 'currentAmount cannot be negative')
      .max(9999999999.99)
      .default(0),
    monthlyContribution: z.preprocess(
      emptyOrUndefinedToNull,
      z.coerce.number().finite().min(0, 'monthlyContribution cannot be negative').max(9999999999.99).nullable()
    ),
    deadline: z.preprocess(emptyOrUndefinedToNull, dateStringSchema.nullable()),
  }),
};

const updateGoalSchema = {
  params: goalIdParamSchema.params,
  body: z
    .object({
      name: z.string().trim().min(1).max(100).optional(),
      targetAmount: z.coerce.number().finite().positive().max(9999999999.99).optional(),
      currentAmount: z.coerce.number().finite().min(0).max(9999999999.99).optional(),
      monthlyContribution: z.preprocess(
        emptyToNull,
        z.coerce.number().finite().min(0).max(9999999999.99).nullable().optional()
      ),
      deadline: z.preprocess(emptyToNull, dateStringSchema.nullable().optional()),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
};

const contributeGoalSchema = {
  params: goalIdParamSchema.params,
  body: z.object({
    amount: z.coerce
      .number()
      .finite()
      .positive('amount must be greater than 0')
      .max(9999999999.99),
  }),
};

module.exports = {
  goalIdParamSchema,
  createGoalSchema,
  updateGoalSchema,
  contributeGoalSchema,
};

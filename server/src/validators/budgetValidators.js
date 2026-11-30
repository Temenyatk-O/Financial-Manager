const { z } = require('zod');

const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
const emptyToUndefined = (val) => (val === '' ? undefined : val);

function currentUtcMonth() {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
}

const getBudgetsSchema = {
  query: z.object({
    month: z.preprocess(
      emptyToUndefined,
      z
        .string()
        .trim()
        .regex(MONTH_REGEX, 'month must be in YYYY-MM format')
        .default(currentUtcMonth)
    ),
  }),
};

const upsertBudgetSchema = {
  body: z.object({
    categoryId: z.coerce.number().int().positive('categoryId must be a positive integer'),
    monthlyLimit: z.coerce
      .number()
      .finite()
      .positive('monthlyLimit must be greater than 0')
      .max(99999999.99),
    monthYear: z.string().trim().regex(MONTH_REGEX, 'monthYear must be in YYYY-MM format'),
  }),
};

module.exports = {
  getBudgetsSchema,
  upsertBudgetSchema,
};

const { z } = require('zod');

function isValidIsoDate(val) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return false;
  }
  const [y, m, d] = val.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

const dateStringSchema = z
  .string()
  .trim()
  .refine(isValidIsoDate, { message: 'Date must be a valid YYYY-MM-DD calendar date' });

const emptyToUndefined = (val) => (val === '' ? undefined : val);
const emptyToNull = (val) => (val === '' ? null : val);

const listTransactionsSchema = {
  query: z.object({
    page: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).default(1)),
    pageSize: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(100).default(20)),
    type: z.preprocess(emptyToUndefined, z.enum(['income', 'expense']).optional()),
    categoryId: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().optional()),
    startDate: z.preprocess(emptyToUndefined, dateStringSchema.optional()),
    endDate: z.preprocess(emptyToUndefined, dateStringSchema.optional()),
    search: z.preprocess(emptyToUndefined, z.string().trim().max(100).optional()),
    sort: z.preprocess(
      emptyToUndefined,
      z.enum(['date_desc', 'date_asc', 'amount_desc', 'amount_asc']).default('date_desc')
    ),
  }),
};

const createTransactionSchema = {
  body: z.object({
    categoryId: z.coerce.number().int().positive('categoryId must be a positive integer'),
    amount: z.coerce
      .number()
      .finite()
      .positive('amount must be greater than 0')
      .max(99999999.99, 'amount exceeds maximum allowed value'),
    description: z.preprocess(emptyToNull, z.string().trim().max(255).nullable().optional()),
    date: dateStringSchema,
  }),
};

const transactionIdParamSchema = {
  params: z.object({
    id: z.coerce.number().int().positive('Transaction id must be a positive integer'),
  }),
};

const updateTransactionSchema = {
  params: transactionIdParamSchema.params,
  body: z
    .object({
      categoryId: z.coerce.number().int().positive().optional(),
      amount: z.coerce.number().finite().positive().max(99999999.99).optional(),
      description: z.preprocess(emptyToNull, z.string().trim().max(255).nullable().optional()),
      date: dateStringSchema.optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
};

const spendingQuerySchema = {
  query: z.object({
    startDate: z.preprocess(emptyToUndefined, dateStringSchema.optional()),
    endDate: z.preprocess(emptyToUndefined, dateStringSchema.optional()),
  }),
};

const exportTransactionsSchema = {
  query: z.object({
    format: z.preprocess(emptyToUndefined, z.enum(['csv']).default('csv')),
    type: z.preprocess(emptyToUndefined, z.enum(['income', 'expense']).optional()),
    categoryId: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().optional()),
    startDate: z.preprocess(emptyToUndefined, dateStringSchema.optional()),
    endDate: z.preprocess(emptyToUndefined, dateStringSchema.optional()),
    search: z.preprocess(emptyToUndefined, z.string().trim().max(100).optional()),
  }),
};

const importTransactionsSchema = {
  body: z
    .object({
      csvText: z.string().max(100000).optional(),
      rows: z.array(z.record(z.string(), z.unknown())).max(500).optional(),
      mapping: z.record(z.string(), z.string()).optional(),
      dryRun: z.boolean().optional().default(false),
    })
    .refine((data) => Boolean(data.csvText && data.csvText.trim()) || Array.isArray(data.rows), {
      message: 'Either csvText or rows must be provided',
    }),
};

module.exports = {
  isValidIsoDate,
  dateStringSchema,
  listTransactionsSchema,
  createTransactionSchema,
  transactionIdParamSchema,
  updateTransactionSchema,
  spendingQuerySchema,
  exportTransactionsSchema,
  importTransactionsSchema,
};

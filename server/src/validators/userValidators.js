const { z } = require('zod');

const updateMeSchema = {
  body: z
    .object({
      name: z.string().trim().min(1, 'Name cannot be empty').max(100).optional(),
      currency: z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z]{3}$/, 'Currency must be a 3-letter ISO code (e.g. USD, EUR)')
        .optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field (name or currency) must be provided',
    }),
};

module.exports = {
  updateMeSchema,
};

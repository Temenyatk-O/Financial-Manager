const { z } = require('zod');

const registerSchema = {
  body: z.object({
    name: z.string().trim().min(1, 'Name is required').max(100, 'Name must be at most 100 characters'),
    email: z.string().trim().toLowerCase().email('Valid email is required').max(100),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be at most 128 characters'),
  }),
};

const loginSchema = {
  body: z.object({
    email: z.string().trim().toLowerCase().email('Valid email is required').max(100),
    password: z.string().min(1, 'Password is required').max(128),
  }),
};

module.exports = {
  registerSchema,
  loginSchema,
};

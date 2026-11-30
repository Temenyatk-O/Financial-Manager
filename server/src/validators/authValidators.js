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

const changePasswordSchema = {
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required').max(128),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .max(128, 'New password must be at most 128 characters'),
  }),
};

const forgotPasswordSchema = {
  body: z.object({
    email: z.string().trim().toLowerCase().email('Valid email is required').max(100),
  }),
};

const resetPasswordSchema = {
  body: z.object({
    token: z.string().trim().min(16, 'Reset token is invalid').max(256),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .max(128, 'New password must be at most 128 characters'),
  }),
};

module.exports = {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
};

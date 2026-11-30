const { z } = require('zod');

const emptyToUndefined = (val) => (val === '' ? undefined : val);

const monthlyAnalyticsSchema = {
  query: z.object({
    months: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(24).default(6)),
  }),
};

module.exports = {
  monthlyAnalyticsSchema,
};

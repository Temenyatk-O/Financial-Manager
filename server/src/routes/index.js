const express = require('express');
const { pingDb } = require('../config/db');
const { env } = require('../config/env');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const categoryRoutes = require('./categoryRoutes');
const transactionRoutes = require('./transactionRoutes');
const goalRoutes = require('./goalRoutes');
const analyticsRoutes = require('./analyticsRoutes');
const budgetRoutes = require('./budgetRoutes');
const recurringRoutes = require('./recurringRoutes');

const router = express.Router();

router.get('/ping-db', async (req, res) => {
  try {
    await pingDb();
    res.status(200).json({ ok: true, status: 'connected' });
  } catch (err) {
    if (env.NODE_ENV !== 'test') {
      console.error('[ping-db]', err);
    }
    res.status(500).json({
      error: env.NODE_ENV === 'production' ? 'Database connection failed' : (err.message || 'Database connection failed'),
      code: 'DB_UNAVAILABLE',
    });
  }
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/categories', categoryRoutes);
router.use('/transactions', transactionRoutes);
router.use('/goals', goalRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/budgets', budgetRoutes);
router.use('/recurring', recurringRoutes);

module.exports = router;

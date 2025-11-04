// backend/routes/reports.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Invoice = require('../models/Invoice');
const Expense = require('../models/Expense');

router.get('/pnl', auth, async (req, res) => {
  const { start, end } = req.query;
  const userId = req.user.userId;
  const query = { userId };

  if (start && end) {
    query.date = { $gte: new Date(start), $lte: new Date(end) };
  }

  try {
    // 1. Revenue = paid invoices
    const paidInvoices = await Invoice.find({
      ...query,
      status: 'paid'
    }).select('total');

    const revenue = paidInvoices.reduce((sum, inv) => sum + inv.total, 0);

    // 2. COGS = sum of item.cogs from paid invoices
    const cogs = paidInvoices.reduce((sum, inv) => {
      return sum + (inv.items?.reduce((s, i) => s + (i.cogs * i.quantity), 0) || 0);
    }, 0);

    // 3. Expenses = all manual + bank expenses
    const expenses = await Expense.find(query).select('amount category');

    const grossProfit = revenue - cogs;
    const netProfit = grossProfit - expenses.reduce((s, e) => s + e.amount, 0);

    const byCategory = expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {});

    res.json({
      revenue,
      cogs,
      grossProfit,
      expenses: expenses.reduce((s, e) => s + e.amount, 0),
      netProfit,
      byCategory
    });
  } catch (err) {
    console.error('P&L error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

router.get('/balance-sheet', auth, async (req, res) => {
  const userId = req.user.userId;

  try {
    // 1. Revenue (all paid)
    const revenue = await Invoice.aggregate([
      { $match: { userId, status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);

    // 2. COGS
    const cogs = await Invoice.aggregate([
      { $match: { userId, status: 'paid' } },
      { $unwind: '$items' },
      {
        $group: {
          _id: null,
          total: { $sum: { $multiply: ['$items.cogs', '$items.quantity'] } }
        }
      }
    ]);

    // 3. Expenses
    const totalExpenses = await Expense.aggregate([
      { $match: { userId } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const rev = revenue[0]?.total || 0;
    const c = cogs[0]?.total || 0;
    const exp = totalExpenses[0]?.total || 0;

    res.json({
      assets: 0, // placeholder – add bank balance later
      liabilities: 0,
      equity: rev - c - exp
    });
  } catch (err) {
    console.error('BS error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
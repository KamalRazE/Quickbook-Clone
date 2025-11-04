// backend/routes/pending.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const PendingTransaction = require('../models/PendingTransaction');
const Expense = require('../models/Expense');
const BankTransaction = require('../models/BankTransaction');

router.get('/', auth, async (req, res) => {
  try {
    const pending = await PendingTransaction.find({ userId: req.user.userId, status: 'pending' })
      .sort({ date: -1 });
    res.json(pending);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.post('/approve', auth, async (req, res) => {
  const { ids, finalCategories } = req.body; // arrays
  try {
    const pendings = await PendingTransaction.find({ _id: { $in: ids }, userId: req.user.userId });

    const expensePromises = pendings.map(async (p, i) => {
      const exp = new Expense({
        userId: p.userId,
        description: p.description,
        amount: p.amount,
        date: p.date,
        category: finalCategories[i],
        source: 'bank',
        bankTxId: p.bankTxId,
      });
      await exp.save();

      await BankTransaction.updateOne(
        { _id: p.bankTxId },
        { classified: true, expenseId: exp._id }
      );

      await PendingTransaction.updateOne(
        { _id: p._id },
        { status: 'approved' }
      );
    });

    await Promise.all(expensePromises);
    res.json({ approved: ids.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Approval failed' });
  }
});

router.post('/reject', auth, async (req, res) => {
  const { ids } = req.body;
  try {
    await PendingTransaction.updateMany(
      { _id: { $in: ids }, userId: req.user.userId },
      { status: 'rejected' }
    );
    res.json({ rejected: ids.length });
  } catch (err) {
    res.status(500).json({ msg: 'Reject failed' });
  }
});

module.exports = router;
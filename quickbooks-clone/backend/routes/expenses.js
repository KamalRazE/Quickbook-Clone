const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Expense = require('../models/Expense');

// Create
router.post('/', auth, async (req, res) => {
  const { description, amount, category, date } = req.body;
  try {
    const exp = new Expense({ userId: req.user.userId, description, amount, category, date });
    await exp.save();
    res.json(exp);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// List
router.get('/', auth, async (req, res) => {
  try {
    const exps = await Expense.find({ userId: req.user.userId }).sort({ date: -1 });
    res.json(exps);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Update
router.put('/:id', auth, async (req, res) => {
  const { description, amount, category, date } = req.body;
  try {
    const exp = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { description, amount, category, date },
      { new: true }
    );
    if (!exp) return res.status(404).json({ msg: 'Not found' });
    res.json(exp);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Delete
router.delete('/:id', auth, async (req, res) => {
  try {
    const exp = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
    if (!exp) return res.status(404).json({ msg: 'Not found' });
    res.json({ msg: 'Deleted' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
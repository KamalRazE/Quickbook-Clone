const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Invoice = require('../models/Invoice');

// Create
router.post('/', auth, async (req, res) => {
  const { invoiceNumber, customerName, dueDate, items, total, status } = req.body;
  try {
    const invoice = new Invoice({
      userId: req.user.userId,
      invoiceNumber,
      customerName,
      dueDate: new Date(dueDate),
      items,
      total,
      status
    });
    await invoice.save();
    res.json(invoice);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// List
router.get('/', auth, async (req, res) => {
  try {
    const invoices = await Invoice.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json(invoices);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Update
router.put('/:id', auth, async (req, res) => {
  const { invoiceNumber, customerName, dueDate, items, total, status } = req.body;
  try {
    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { invoiceNumber, customerName, dueDate: new Date(dueDate), items, total, status },
      { new: true }
    );
    if (!invoice) return res.status(404).json({ msg: 'Not found' });
    res.json(invoice);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Update status (e.g., mark paid)
router.put('/:id/status', auth, async (req, res) => {
  const { status, paidDate } = req.body;
  try {
    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { status, paidDate: new Date(paidDate) },
      { new: true }
    );
    if (!invoice) return res.status(404).json({ msg: 'Not found' });
    res.json(invoice);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Delete
router.delete('/:id', auth, async (req, res) => {
  try {
    const invoice = await Invoice.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
    if (!invoice) return res.status(404).json({ msg: 'Not found' });
    res.json({ msg: 'Deleted' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
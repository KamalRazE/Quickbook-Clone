const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, required: true },
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  category: {
    type: String,
    enum: ['COGS', 'Operating', 'Marketing', 'Admin', 'Other'],
    default: 'Operating'
  },
  source: { type: String, enum: ['manual', 'bank'], default: 'manual' },
  bankTxId: { type: String }
});

module.exports = mongoose.model('Expense', expenseSchema);

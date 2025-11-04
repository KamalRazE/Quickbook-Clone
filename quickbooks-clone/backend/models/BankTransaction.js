const mongoose = require('mongoose');

const bankTxSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: Date,
  description: String,
  amount: Number,
  type: { type: String, enum: ['debit', 'credit'] },
  raw: mongoose.Schema.Types.Mixed,
  classified: { type: Boolean, default: false },
  expenseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Expense' }
});

module.exports = mongoose.model('BankTransaction', bankTxSchema);
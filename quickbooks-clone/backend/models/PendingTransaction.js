// backend/models/PendingTransaction.js
const mongoose = require('mongoose');

const pendingTxSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  description: { type: String, required: true },
  amount: { type: Number, required: true },
  mlSuggestion: { type: String },
  mlConfidence: { type: Number },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  bankTxId: { type: mongoose.Schema.Types.ObjectId, ref: 'BankTransaction' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PendingTransaction', pendingTxSchema);
const Invoice = require('../models/Invoice');
const Expense = require('../models/Expense');

const getPnL = async (userId, start, end) => {
  const paidInvoices = await Invoice.aggregate([
    { $match: { userId, status: 'paid', paidDate: { $gte: start, $lte: end } } },
    {
      $project: {
        revenue: '$total',
        cogs: {
          $sum: {
            $map: {
              input: '$items',
              as: 'item',
              in: { $multiply: ['$$item.quantity', '$$item.cogs'] }
            }
          }
        }
      }
    },
    { $group: { _id: null, revenue: { $sum: '$revenue' }, cogs: { $sum: '$cogs' } } }
  ]);

  const expenses = await Expense.aggregate([
    { $match: { userId, date: { $gte: start, $lte: end } } },
    { $group: { _id: '$category', total: { $sum: '$amount' } } }
  ]);

  const revenue = paidInvoices[0]?.revenue || 0;
  const cogs = paidInvoices[0]?.cogs || 0;
  const grossProfit = revenue - cogs;

  const opEx = expenses.find(e => e._id === 'Operating')?.total || 0;
  const netIncome = grossProfit - opEx;

  return { revenue, cogs, grossProfit, operatingExpenses: opEx, netIncome };
};

const getBalanceSheet = async (userId, asOf) => {
  const paid = await Invoice.aggregate([
    { $match: { userId, status: 'paid', paidDate: { $lte: asOf } } },
    { $group: { _id: null, cashIn: { $sum: '$total' } } }
  ]);

  const allExp = await Expense.aggregate([
    { $match: { userId, date: { $lte: asOf } } },
    { $group: { _id: null, cashOut: { $sum: '$amount' } } }
  ]);

  const cash = (paid[0]?.cashIn || 0) - (allExp[0]?.cashOut || 0);

  const ar = await Invoice.aggregate([
    { $match: { userId, status: { $in: ['sent', 'overdue'] }, dueDate: { $lte: asOf } } },
    { $group: { _id: null, ar: { $sum: '$total' } } }
  ]);

  const totalAssets = cash + (ar[0]?.ar || 0);
  const equity = totalAssets;

  return { cash, accountsReceivable: ar[0]?.ar || 0, totalAssets, equity };
};

module.exports = { getPnL, getBalanceSheet };
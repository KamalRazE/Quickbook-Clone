import { useEffect, useState } from 'react';
import { reports } from '../services/api';

export default function Reports() {
  const [pnl, setPnl] = useState(null);
  const [bs, setBs] = useState(null);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const loadPnl = async () => {
    const params = dateRange.start && dateRange.end
      ? `?start=${dateRange.start}&end=${dateRange.end}`
      : '';
    const res = await reports.pnl(params);
    setPnl(res.data);
  };

  const loadBs = async () => {
    const res = await reports.balanceSheet();
    setBs(res.data);
  };

  useEffect(() => {
    loadPnl();
    loadBs();
  }, [dateRange]);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <h2 className="text-2xl font-bold">Financial Reports</h2>

      {/* Date Filter */}
      <div className="flex gap-3 items-end">
        <div>
          <label className="block text-sm font-medium">Start</label>
          <input
            type="date"
            value={dateRange.start}
            onChange={e => setDateRange({ ...dateRange, start: e.target.value })}
            className="mt-1 block w-full rounded border-gray-300"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">End</label>
          <input
            type="date"
            value={dateRange.end}
            onChange={e => setDateRange({ ...dateRange, end: e.target.value })}
            className="mt-1 block w-full rounded border-gray-300"
          />
        </div>
        <button
          onClick={loadPnl}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Apply
        </button>
      </div>

      {/* P&L */}
      {pnl && (
        <div className="bg-white p-6 rounded shadow">
          <h3 className="text-lg font-semibold mb-4">Profit & Loss</h3>
          <table className="w-full text-left">
            <tbody>
              <tr><td className="py-1">Revenue</td><td className="text-right">${pnl.revenue.toFixed(2)}</td></tr>
              <tr><td className="py-1">COGS</td><td className="text-right">-${pnl.cogs.toFixed(2)}</td></tr>
              <tr className="font-bold border-t"><td>Gross Profit</td><td className="text-right">${pnl.grossProfit.toFixed(2)}</td></tr>
              <tr><td className="py-1">Expenses</td><td className="text-right">-${pnl.expenses.toFixed(2)}</td></tr>
              <tr className="font-bold border-t"><td>Net Profit</td><td className="text-right">${pnl.netProfit.toFixed(2)}</td></tr>
            </tbody>
          </table>

          <details className="mt-4">
            <summary className="cursor-pointer text-sm font-medium">Expenses by Category</summary>
            <ul className="mt-2 text-sm">
              {Object.entries(pnl.byCategory).map(([cat, amt]) => (
                <li key={cat}>{cat}: ${amt.toFixed(2)}</li>
              ))}
            </ul>
          </details>
        </div>
      )}

      {/* Balance Sheet */}
      {bs && (
        <div className="bg-white p-6 rounded shadow">
          <h3 className="text-lg font-semibold mb-4">Balance Sheet</h3>
          <table className="w-full text-left">
            <tbody>
              <tr><td className="font-bold">Assets</td><td className="text-right">${bs.assets.toFixed(2)}</td></tr>
              <tr><td className="font-bold">Liabilities</td><td className="text-right">${bs.liabilities.toFixed(2)}</td></tr>
              <tr className="font-bold border-t"><td>Equity</td><td className="text-right">${bs.equity.toFixed(2)}</td></tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
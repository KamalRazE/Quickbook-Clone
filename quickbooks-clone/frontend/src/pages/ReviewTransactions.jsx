import { useEffect, useState } from 'react';
import { pending } from '../services/api';

export default function ReviewTransactions() {
  const [txs, setTxs] = useState([]);
  const [selected, setSelected] = useState([]);
  const [categories, setCategories] = useState({});

  const load = async () => {
    const Rt = await pending.list();
    setTxs(Rt.data);
    setSelected([]);
    const cats = {};
    Rt.data.forEach(t => { cats[t._id] = t.mlSuggestion; });
    setCategories(cats);
  };

  useEffect(() => { load(); }, []);

  const toggle = (id) => {
    setSelected(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const approve = async () => {
    const finalCats = selected.map(id => categories[id]);
    await pending.approve({ ids: selected, finalCategories: finalCats });
    load();
  };

  const reject = async () => {
    await pending.reject({ ids: selected });
    load();
  };

  if (txs.length === 0) {
    return <div className="p-6 text-center text-gray-500">No pending transactions</div>;
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Review & Classify Transactions</h2>

      <div className="bg-white rounded shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2"><input type="checkbox" onChange={(e) => {
                setSelected(e.target.checked ? txs.map(t => t._id) : []);
              }} /></th>
              <th className="px-4 py-2 text-left">Date</th>
              <th className="px-4 py-2 text-left">Description</th>
              <th className="px-4 py-2 text-right">Amount</th>
              <th className="px-4 py-2">ML Suggestion</th>
              <th className="px-4 py-2">Final Category</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {txs.map(t => (
              <tr key={t._id} className="hover:bg-gray-50">
                <td className="px-4 py-2">
                  <input type="checkbox" checked={selected.includes(t._id)} onChange={() => toggle(t._id)} />
                </td>
                <td className="px-4 py-2">{new Date(t.date).toLocaleDateString()}</td>
                <td className="px-4 py-2">{t.description}</td>
                <td className="px-4 py-2 text-right">${t.amount.toFixed(2)}</td>
                <td className="px-4 py-2">
                  <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                    {t.mlSuggestion} ({(t.mlConfidence * 100).toFixed(0)}%)
                  </span>
                </td>
                <td className="px-4 py-2">
                  <select
                    value={categories[t._id] || ''}
                    onChange={e => setCategories({ ...categories, [t._id]: e.target.value })}
                    className="text-sm border rounded p-1"
                  >
                    <option value="COGS">COGS</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Admin">Admin</option>
                    <option value="Operating">Operating</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex gap-3">
        <button
          onClick={approve}
          disabled={selected.length === 0}
          className="bg-green-600 text-white px-4 py-2 rounded disabled:bg-gray-400"
        >
          Approve Selected ({selected.length})
        </button>
        <button
          onClick={reject}
          disabled={selected.length === 0}
          className="bg-red-600 text-white px-4 py-2 rounded disabled:bg-gray-400"
        >
          Reject Selected
        </button>
      </div>
    </div>
  );
}
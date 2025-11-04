import { useEffect, useState } from 'react';
import { expense } from '../services/api';

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null); // null = create, string = edit
  const [form, setForm] = useState({
    description: '',
    amount: '',
    category: 'Operating',
    date: new Date().toISOString().split('T')[0]
  });

  // Load expenses
  const loadExpenses = async () => {
    try {
      const res = await expense.list();
      setExpenses(res.data);
    } catch (err) {
      console.error('Failed to load expenses', err);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  // Start editing
  const startEdit = (exp) => {
    setEditingId(exp._id);
    setForm({
      description: exp.description,
      amount: exp.amount,
      category: exp.category,
      date: new Date(exp.date).toISOString().split('T')[0]
    });
    setShowForm(true);
  };

  // Cancel edit/create
  const cancelForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({
      description: '',
      amount: '',
      category: 'Operating',
      date: new Date().toISOString().split('T')[0]
    });
  };

  // Submit (create or update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      description: form.description,
      amount: parseFloat(form.amount),
      category: form.category,
      date: form.date
    };

    try {
      if (editingId) {
        // Update
        await expense.update(editingId, payload);
      } else {
        // Create
        await expense.create(payload);
      }
      cancelForm();
      loadExpenses();
    } catch (err) {
      alert('Failed: ' + (err.response?.data?.msg || err.message));
    }
  };

  // Delete expense
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await expense.remove(id);
      loadExpenses();
    } catch (err) {
      alert('Delete failed: ' + (err.response?.data?.msg || err.message));
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Expenses</h2>
        <button
          onClick={() => {
            setEditingId(null);
            setShowForm(true);
          }}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md shadow-sm transition"
        >
          + Add Expense
        </button>
      </div>

      {/* Expense Form (Create or Edit) */}
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8 border">
          <h3 className="text-lg font-semibold mb-4">
            {editingId ? 'Edit Expense' : 'New Expense'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input
                type="text"
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Office Supplies"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="COGS">Cost of Goods Sold</option>
                <option value="Operating">Operating Expense</option>
                <option value="Marketing">Marketing</option>
                <option value="Admin">Admin / Office</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md font-medium"
              >
                {editingId ? 'Update' : 'Save'}
              </button>
              <button
                type="button"
                onClick={cancelForm}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-5 py-2 rounded-md font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Expenses Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {expenses.length === 0 ? (
          <p className="p-8 text-center text-gray-500">No expenses yet. Add one above!</p>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {expenses.map((exp) => (
                <tr key={exp._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(exp.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {exp.description}
                    {exp.source === 'bank' && (
                      <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                        Bank
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        exp.category === 'COGS'
                          ? 'bg-orange-100 text-orange-800'
                          : exp.category === 'Marketing'
                          ? 'bg-pink-100 text-pink-800'
                          : exp.category === 'Admin'
                          ? 'bg-blue-100 text-blue-800'
                          : exp.category === 'Other'
                          ? 'bg-gray-100 text-gray-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {exp.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-red-600">
                    -${exp.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => startEdit(exp)}
                      className="text-indigo-600 hover:text-indigo-900 mr-3"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(exp._id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
import { useEffect, useState } from 'react';
import { invoice } from '../services/api';

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null); // null = create
  const [form, setForm] = useState({
    invoiceNumber: '',
    customerName: '',
    dueDate: new Date().toISOString().split('T')[0],
    items: [{ description: '', quantity: 1, price: 0, cogs: 0 }],
    total: 0,
    status: 'draft'
  });

  // Load invoices
  const loadInvoices = async () => {
    try {
      const res = await invoice.list();
      setInvoices(res.data);
    } catch (err) {
      console.error('Failed to load invoices', err);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, []);

  // Start editing
  const startEdit = (inv) => {
    setEditingId(inv._id);
    setForm({
      invoiceNumber: inv.invoiceNumber,
      customerName: inv.customerName,
      dueDate: new Date(inv.dueDate).toISOString().split('T')[0],
      items: inv.items || [],
      total: inv.total,
      status: inv.status
    });
    setShowForm(true);
  };

  // Cancel
  const cancelForm = () => {
    setShowForm(false);
    setEditingId(null);
    resetForm();
  };

  const resetForm = () => {
    setForm({
      invoiceNumber: '',
      customerName: '',
      dueDate: new Date().toISOString().split('T')[0],
      items: [{ description: '', quantity: 1, price: 0, cogs: 0 }],
      total: 0,
      status: 'draft'
    });
  };

  // Update total
  const updateTotal = () => {
    const total = form.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    setForm({ ...form, total });
  };

  // Add/remove item
  const addItem = () => {
    setForm({ ...form, items: [...form.items, { description: '', quantity: 1, price: 0, cogs: 0 }] });
  };

  const removeItem = (index) => {
    const items = form.items.filter((_, i) => i !== index);
    setForm({ ...form, items });
    updateTotal();
  };

  // Submit (create/update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    updateTotal();
    const payload = { ...form };

    try {
      if (editingId) {
        await invoice.update(editingId, payload);
      } else {
        await invoice.create(payload);
      }
      cancelForm();
      loadInvoices();
    } catch (err) {
      alert('Failed: ' + (err.response?.data?.msg || err.message));
    }
  };

  // Delete
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this invoice?')) return;
    try {
      await invoice.remove(id);
      loadInvoices();
    } catch (err) {
      alert('Delete failed: ' + (err.response?.data?.msg || err.message));
    }
  };

  // Mark paid
  const markPaid = async (id) => {
    try {
      await invoice.updateStatus(id, { status: 'paid', paidDate: new Date().toISOString() });
      loadInvoices();
    } catch (err) {
      alert('Update failed: ' + err.message);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Invoices</h2>
        <button
          onClick={() => {
            setEditingId(null);
            setShowForm(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow-sm transition"
        >
          + New Invoice
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8 border">
          <h3 className="text-lg font-semibold mb-4">{editingId ? 'Edit Invoice' : 'New Invoice'}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Invoice #</label>
                <input
                  type="text"
                  required
                  value={form.invoiceNumber}
                  onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder="INV-001"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                <input
                  type="text"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Acme Corp"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
              <input
                type="date"
                required
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Items</label>
              {form.items.map((item, idx) => (
                <div key={idx} className="flex gap-2 mb-2 p-2 bg-gray-50 rounded">
                  <input
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) => {
                      const items = [...form.items];
                      items[idx].description = e.target.value;
                      setForm({ ...form, items });
                    }}
                    className="flex-1 p-2 border rounded"
                  />
                  <input
                    type="number"
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) => {
                      const items = [...form.items];
                      items[idx].quantity = parseInt(e.target.value) || 0;
                      setForm({ ...form, items });
                      updateTotal();
                    }}
                    className="w-16 p-2 border rounded"
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Price"
                    value={item.price}
                    onChange={(e) => {
                      const items = [...form.items];
                      items[idx].price = parseFloat(e.target.value) || 0;
                      setForm({ ...form, items });
                      updateTotal();
                    }}
                    className="w-20 p-2 border rounded"
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="COGS"
                    value={item.cogs}
                    onChange={(e) => {
                      const items = [...form.items];
                      items[idx].cogs = parseFloat(e.target.value) || 0;
                      setForm({ ...form, items });
                    }}
                    className="w-20 p-2 border rounded"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="text-red-600 hover:text-red-800"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addItem}
                className="text-blue-600 hover:underline text-sm"
              >
                + Add Item
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="draft">Draft</option>
                  <option value="sent">Sent</option>
                  <option value="paid">Paid</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold text-gray-900">Total: ${form.total.toFixed(2)}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md">
                {editingId ? 'Update' : 'Create'}
              </button>
              <button type="button" onClick={cancelForm} className="bg-gray-300 hover:bg-gray-400 px-5 py-2 rounded-md">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {invoices.length === 0 ? (
          <p className="p-8 text-center text-gray-500">No invoices yet. Create one above!</p>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Number</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {invoices.map((inv) => (
                <tr key={inv._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {inv.invoiceNumber}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{inv.customerName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(inv.dueDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                    ${inv.total.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        inv.status === 'paid'
                          ? 'bg-green-100 text-green-800'
                          : inv.status === 'overdue'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => startEdit(inv)}
                      className="text-indigo-600 hover:text-indigo-900 mr-3"
                    >
                      Edit
                    </button>
                    {inv.status !== 'paid' && (
                      <button
                        onClick={() => markPaid(inv._id)}
                        className="text-green-600 hover:text-green-900 mr-3"
                      >
                        Mark Paid
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(inv._id)}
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
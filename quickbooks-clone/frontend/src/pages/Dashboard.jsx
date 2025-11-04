import { Link } from 'react-router-dom';

export default function Dashboard() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to="/invoices" className="bg-white p-6 rounded shadow hover:shadow-lg text-center">
          <h2 className="text-xl font-semibold">Invoices</h2>
        </Link>
        <Link to="/expenses" className="bg-white p-6 rounded shadow hover:shadow-lg text-center">
          <h2 className="text-xl font-semibold">Expenses</h2>
        </Link>
        <Link to="/reports" className="bg-white p-6 rounded shadow hover:shadow-lg text-center">
          <h2 className="text-xl font-semibold">Reports (P&L / BS)</h2>
        </Link>
        <Link to="/bank" className="bg-white p-6 rounded shadow hover:shadow-lg text-center">
          <h2 className="text-xl font-semibold">Import Bank CSV</h2>
        </Link>
        <Link to="/review" className="bg-white p-6 rounded shadow hover:shadow-lg text-center">
          <h2 className="text-xl font-semibold">Review Transactions</h2>
          <p className="text-sm text-gray-600">Classify bank imports</p>
        </Link>
        
      </div>
    </div>
  );
}

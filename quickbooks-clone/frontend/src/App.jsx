import { Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import Login from './components/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Invoices from './pages/Invoices.jsx';
import Expenses from './pages/Expenses.jsx';
import Reports from './pages/Reports.jsx';
import BankImport from './pages/BankImport.jsx';
import ReviewTransactions from './pages/ReviewTransactions';   // ← NEW LINE

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  const login = (t) => {
    localStorage.setItem('token', t);
    setToken(t);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {token ? (
        <>
          <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
            <h1 className="text-xl font-bold">QuickBooks Clone</h1>
            <button onClick={logout} className="text-red-600 hover:underline">
              Logout
            </button>
          </nav>

          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/expenses" element={<Expenses />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/bank" element={<BankImport />} />
            <Route path="*" element={<Navigate to="/" />} />
            <Route path="/review" element={<ReviewTransactions />} />
          </Routes>
        </>
      ) : (
        <Routes>
          <Route path="/" element={<Login onLogin={login} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      )}
    </div>
  );
}

export default App;
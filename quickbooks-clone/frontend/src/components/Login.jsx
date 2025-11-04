import { useState } from 'react';
import { auth } from '../services/api';

export default function Login({ onLogin }) {
  const [isReg, setIsReg] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', name: '', businessName: '' });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = isReg
        ? await auth.register(form)
        : await auth.login({ email: form.email, password: form.password });
      onLogin(res.data.token);
    } catch (err) {
      alert(err.response?.data?.msg || 'Error');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <form onSubmit={submit} className="bg-white p-8 rounded-lg shadow-md w-96 space-y-4">
        <h2 className="text-2xl font-bold text-center">{isReg ? 'Register' : 'Login'}</h2>

        {isReg && (
          <>
            <input
              placeholder="Name"
              className="w-full p-2 border rounded"
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <input
              placeholder="Business Name"
              className="w-full p-2 border rounded"
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
            />
          </>
        )}

        <input
          type="email"
          placeholder="Email"
          className="w-full p-2 border rounded"
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full p-2 border rounded"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
          {isReg ? 'Register' : 'Login'}
        </button>

        <button
          type="button"
          className="w-full text-sm text-blue-600 hover:underline"
          onClick={() => setIsReg(!isReg)}
        >
          Switch to {isReg ? 'Login' : 'Register'}
        </button>
      </form>
    </div>
  );
}
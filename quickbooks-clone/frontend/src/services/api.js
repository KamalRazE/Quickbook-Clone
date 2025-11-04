// frontend/src/services/api.js
import axios from 'axios';

// Dynamic base URL: dev → localhost:5000, prod → /api
const API_BASE = import.meta.env.DEV
  ? 'http://localhost:5000'
  : '/api';

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true, // Important for cookie-based auth
});

// ────── Request Interceptor: Add JWT from localStorage ──────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// ────── AUTH ──────
export const auth = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
};

// ────── INVOICE ──────
export const invoice = {
  create: (data) => api.post('/api/invoices', data),
  list: () => api.get('/api/invoices'),
  update: (id, data) => api.put(`/api/invoices/${id}`, data),
  remove: (id) => api.delete(`/api/invoices/${id}`),
  updateStatus: (id, data) => api.put(`/api/invoices/${id}/status`, data),
};

// ────── EXPENSE ──────
export const expense = {
  create: (data) => api.post('/api/expenses', data),
  list: () => api.get('/api/expenses'),
  update: (id, data) => api.put(`/api/expenses/${id}`, data),
  remove: (id) => api.delete(`/api/expenses/${id}`),
};

// ────── BANK IMPORT ──────
export const bank = {
  import: (formData) => api.post('/api/bank/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// ────── PENDING TRANSACTIONS ──────
export const pending = {
  list: () => api.get('/api/pending'),
  approve: (data) => api.post('/api/pending/approve', data),
  reject: (data) => api.post('/api/pending/reject', data),
};

// ────── REPORTS ──────
export const reports = {
  pnl: (params = '') => api.get(`/api/reports/pnl${params}`),
  balanceSheet: () => api.get('/api/reports/balance-sheet'),
};

// ────── Default Export ──────
export default api;
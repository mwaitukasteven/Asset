import { useEffect, useState } from 'react';
import api from '../api/client';

export default function BudgetPlansPage() {
  const [budgets, setBudgets] = useState([]);
  const [revenue, setRevenue] = useState('0');
  const [form, setForm] = useState({ year: new Date().getFullYear(), total_budget: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    const year = form.year;
    const [bRes, rRes] = await Promise.all([
      api.get('/budgets/budgets/'),
      api.get('/budgets/revenue/', { params: { year } }),
    ]);
    setBudgets(bRes.data);
    setRevenue(rRes.data.total_revenue);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.post('/budgets/budgets/', form);
      setMessage('Budget plan created.');
      setForm({ year: new Date().getFullYear(), total_budget: '' });
      load();
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Failed'));
    }
  };

  return (
    <>
      <div className="page-header"><h2>Budget Plans</h2></div>
      <div className="alert alert-info">
        Available revenue for {form.year}: <strong>{Number(revenue).toLocaleString()}</strong> — budget cannot exceed revenue.
      </div>
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
      <div className="card">
        <h3>Create Annual Budget Plan</h3>
        <form className="form-grid form-wide" onSubmit={handleSubmit}>
          <label>Year<input type="number" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} required /></label>
          <label>Total Budget<input type="number" step="0.01" value={form.total_budget} onChange={(e) => setForm({ ...form, total_budget: e.target.value })} required /></label>
          <button className="btn" type="submit">Save Budget Plan</button>
        </form>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Year</th><th>Total Budget</th><th>Allocated</th><th>Spent</th><th>Revenue</th><th>Remaining</th></tr></thead>
            <tbody>
              {budgets.map((b) => (
                <tr key={b.id}>
                  <td>{b.year}</td>
                  <td>{b.total_budget}</td>
                  <td>{b.total_allocated}</td>
                  <td>{b.total_spent}</td>
                  <td>{b.revenue_available}</td>
                  <td>{b.remaining_budget}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

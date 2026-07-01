import { useEffect, useState } from 'react';
import api from '../api/client';

const emptyLine = { budget: '', category: 'opex', description: '', linked_property: '', allocated_amount: '', spent_amount: '0' };

export default function BudgetLinesPage() {
  const [budgets, setBudgets] = useState([]);
  const [properties, setProperties] = useState([]);
  const [lines, setLines] = useState([]);
  const [form, setForm] = useState(emptyLine);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    const [b, p, l] = await Promise.all([
      api.get('/budgets/budgets/'),
      api.get('/properties/properties/'),
      api.get('/budgets/lines/', { params: filter ? { budget: filter } : {} }),
    ]);
    setBudgets(b.data);
    setProperties(p.data);
    setLines(l.data);
  };

  useEffect(() => { load(); }, [filter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/budgets/lines/', {
        ...form,
        budget: Number(form.budget),
        linked_property: form.linked_property ? Number(form.linked_property) : null,
      });
      setForm(emptyLine);
      load();
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Failed'));
    }
  };

  return (
    <>
      <div className="page-header"><h2>Budget Lines (OPEX / CAPEX)</h2></div>
      {error && <p className="error">{error}</p>}
      <div className="card">
        <h3>Add Budget Line</h3>
        <form className="form-grid form-wide" onSubmit={handleSubmit}>
          <label>Budget<select value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} required>
            <option value="">Select</option>{budgets.map((b) => <option key={b.id} value={b.id}>{b.year}</option>)}
          </select></label>
          <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="opex">OPEX</option><option value="capex">CAPEX</option>
          </select></label>
          <label>Description<input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label>
          <label>Linked Asset<select value={form.linked_property} onChange={(e) => setForm({ ...form, linked_property: e.target.value })}>
            <option value="">None</option>{properties.map((p) => <option key={p.id} value={p.id}>{p.asset_name}</option>)}
          </select></label>
          <label>Allocated<input type="number" step="0.01" value={form.allocated_amount} onChange={(e) => setForm({ ...form, allocated_amount: e.target.value })} required /></label>
          <label>Spent<input type="number" step="0.01" value={form.spent_amount} onChange={(e) => setForm({ ...form, spent_amount: e.target.value })} /></label>
          <button className="btn" type="submit">Add Line</button>
        </form>
      </div>
      <div className="card">
        <div className="toolbar">
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All budgets</option>
            {budgets.map((b) => <option key={b.id} value={b.id}>{b.year}</option>)}
          </select>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Category</th><th>Description</th><th>Asset</th><th>Allocated</th><th>Spent</th></tr></thead>
            <tbody>
              {lines.map((l) => (
                <tr key={l.id}>
                  <td><span className={`badge ${l.category}`}>{l.category.toUpperCase()}</span></td>
                  <td>{l.description}</td>
                  <td>{l.property_name || '—'}</td>
                  <td>{l.allocated_amount}</td>
                  <td>{l.spent_amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

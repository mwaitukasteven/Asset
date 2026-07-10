import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

export default function BudgetDashboard() {
  const [data, setData] = useState(null);
  const year = new Date().getFullYear();

  useEffect(() => {
    api.get('/budgets/dashboard/', { params: { year } }).then(({ data: d }) => setData(d));
  }, [year]);

  if (!data) return <p className="muted">Loading finance dashboard…</p>;

  const withinRevenue = data.budget_within_revenue;

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Finance Dashboard</h2>
          <p className="muted">Year {data.year} — revenue-driven budget planning</p>
        </div>
        <div className="actions">
          <Link to="/budgets/plans" className="btn">Budget Plans</Link>
          <Link to="/budgets/lines" className="btn secondary">Budget Lines</Link>
        </div>
      </div>

      {!withinRevenue && (
        <div className="alert alert-warn">
          Total budget planned exceeds recorded revenue. Adjust budget plans to fit available revenue.
        </div>
      )}

      <div className="stat-grid">
        <div className="stat-card stat-revenue">
          <span>Total Revenue</span>
          <p>{Number(data.total_revenue).toLocaleString()}</p>
          <Link to="/finance/payments" className="stat-link">View payments →</Link>
        </div>
        <div className="stat-card">
          <span>Budget Planned</span>
          <p>{Number(data.total_budget_planned).toLocaleString()}</p>
        </div>
        <div className="stat-card stat-opex">
          <span>OPEX Allocated / Spent</span>
          <p>{Number(data.opex.allocated).toLocaleString()} / {Number(data.opex.spent).toLocaleString()}</p>
        </div>
        <div className="stat-card stat-capex">
          <span>CAPEX Allocated / Spent</span>
          <p>{Number(data.capex.allocated).toLocaleString()} / {Number(data.capex.spent).toLocaleString()}</p>
        </div>
      </div>

      {data.budgets?.map((b) => (
        <div className="card" key={b.id}>
          <div className="card-header-row">
            <h3>Budget {b.year}</h3>
            <span className="badge">Cap: {b.total_budget}</span>
          </div>
          <div className="mini-stats">
            <span>Allocated: {b.total_allocated}</span>
            <span>Spent: {b.total_spent}</span>
            <span>Remaining: {b.remaining_budget}</span>
            <span className="badge opex">OPEX: {b.opex_allocated}</span>
            <span className="badge capex">CAPEX: {b.capex_allocated}</span>
          </div>
        </div>
      ))}

      <div className="card">
        <h3>Recent Lease Payments (Revenue)</h3>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Amount</th><th>Method</th><th>Invoice Number</th></tr></thead>
            <tbody>
              {data.recent_payments?.length === 0 ? (
                <tr><td colSpan={4} className="muted">No payments recorded yet.</td></tr>
              ) : data.recent_payments?.map((p) => (
                <tr key={p.id}>
                  <td>{p.payment_date}</td>
                  <td>{Number(p.amount_paid).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                  <td>{p.payment_method}</td>
                  <td>{p.invoice_number}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

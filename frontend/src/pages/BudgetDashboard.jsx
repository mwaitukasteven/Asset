import { useEffect, useState } from 'react';
import api from '../api/client';

export default function BudgetDashboard() {
  const [budgets, setBudgets] = useState([]);

  useEffect(() => {
    api.get('/budgets/budgets/').then(({ data }) => setBudgets(data));
  }, []);

  const latest = budgets[0];
  const totalAllocated = budgets.reduce((sum, b) => sum + Number(b.total_allocated || 0), 0);
  const totalSpent = budgets.reduce((sum, b) => sum + Number(b.total_spent || 0), 0);
  const totalBudget = budgets.reduce((sum, b) => sum + Number(b.total_budget || 0), 0);

  return (
    <>
      <div className="page-header">
        <h2>Finance Officer Dashboard</h2>
      </div>
      <div className="grid-2">
        <div className="card">
          <span className="muted">Budget plans</span>
          <p className="stat">{budgets.length}</p>
        </div>
        <div className="card">
          <span className="muted">Total budget (all years)</span>
          <p className="stat">{totalBudget.toLocaleString()}</p>
        </div>
        <div className="card">
          <span className="muted">Total allocated</span>
          <p className="stat">{totalAllocated.toLocaleString()}</p>
        </div>
        <div className="card">
          <span className="muted">Total spent</span>
          <p className="stat">{totalSpent.toLocaleString()}</p>
        </div>
      </div>
      {latest && (
        <div className="card">
          <h3>Latest budget — {latest.year}</h3>
          <p className="muted">
            Total: {latest.total_budget} · Allocated: {latest.total_allocated} · Spent:{' '}
            {latest.total_spent}
          </p>
        </div>
      )}
      <div className="card">
        <h3>Report module integration</h3>
        <p className="muted">
          Your fellow developer&apos;s Report Preparation module pulls budget and lease data via the
          integration export endpoints (see backend integration API).
        </p>
      </div>
    </>
  );
}

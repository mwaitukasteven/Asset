import { useEffect, useState } from 'react';
import api from '../api/client';

export default function FinancialReportsPage() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [report, setReport] = useState(null);

  const load = () => {
    api.get('/budgets/reports/financial/', { params: { year } }).then(({ data }) => setReport(data));
  };

  useEffect(() => {
    load();
  }, [year]);

  if (!report) return <p className="muted">Loading report…</p>;

  return (
    <>
      <div className="page-header">
        <h2>Financial Reports</h2>
        <label className="year-picker">
          Year
          <input type="number" value={year} onChange={(e) => setYear(e.target.value)} />
        </label>
      </div>
      <div className="grid-2">
        <div className="card">
          <span className="muted">Total money received</span>
          <p className="stat">{Number(report.total_money_received).toLocaleString()}</p>
        </div>
        <div className="card">
          <span className="muted">Paid invoices</span>
          <p className="stat">{report.paid_invoices_count}</p>
        </div>
        <div className="card">
          <span className="muted">CAPEX allocated / spent</span>
          <p className="stat">{Number(report.capex.allocated).toLocaleString()} / {Number(report.capex.spent).toLocaleString()}</p>
        </div>
        <div className="card">
          <span className="muted">OPEX allocated / spent</span>
          <p className="stat">{Number(report.opex.allocated).toLocaleString()} / {Number(report.opex.spent).toLocaleString()}</p>
        </div>
      </div>
      <div className="card">
        <h3>Asset expense breakdown</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Asset</th>
                <th>Code</th>
                <th>Category</th>
                <th>Description</th>
                <th>Allocated</th>
                <th>Spent</th>
              </tr>
            </thead>
            <tbody>
              {report.asset_breakdown.length === 0 ? (
                <tr><td colSpan={6} className="muted">No budget lines for this year.</td></tr>
              ) : (
                report.asset_breakdown.map((row, i) => (
                  <tr key={i}>
                    <td>{row.asset}</td>
                    <td>{row.asset_code || '—'}</td>
                    <td>{row.category.toUpperCase()}</td>
                    <td>{row.description}</td>
                    <td>{Number(row.allocated).toLocaleString()}</td>
                    <td>{Number(row.spent).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

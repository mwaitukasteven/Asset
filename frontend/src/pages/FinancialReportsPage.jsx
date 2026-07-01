import { useEffect, useState } from 'react';
import api from '../api/client';

const TABS = [
  { id: 'overall', label: 'Overall Report', endpoint: null },
  { id: 'financial', label: 'Financial Summary', endpoint: '/budgets/reports/financial/' },
  { id: 'leases', label: 'Lease Report', note: 'Export: GET /api/integration/reports/leases/' },
  { id: 'assets', label: 'Asset Report', note: 'Export: GET /api/integration/reports/assets/' },
  { id: 'budgets', label: 'Budget Report', note: 'Export: GET /api/integration/reports/budgets/' },
];

export default function FinancialReportsPage() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [tab, setTab] = useState('overall');
  const [report, setReport] = useState(null);

  useEffect(() => {
    if (tab === 'financial') {
      api.get('/budgets/reports/financial/', { params: { year } }).then(({ data }) => setReport({ type: 'financial', data }));
    } else if (tab === 'overall') {
      setReport({ type: 'overall', data: {
        note: 'Full overall report available via integration API for Student & Patrick modules.',
        endpoints: [
          'GET /api/integration/reports/overall/?year=' + year,
          'GET /api/integration/reports/leases/?year=' + year,
          'GET /api/integration/reports/assets/',
          'GET /api/integration/reports/budgets/?year=' + year,
        ],
        header: 'X-Integration-Key',
      }});
    } else {
      setReport({ type: tab, data: TABS.find((t) => t.id === tab) });
    }
  }, [year, tab]);

  return (
    <>
      <div className="page-header">
        <h2>Reports Hub</h2>
        <label className="year-picker">Year<input type="number" value={year} onChange={(e) => setYear(e.target.value)} /></label>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'financial' && report?.data && (
        <>
          <div className="stat-grid">
            <div className="stat-card stat-revenue"><span>Revenue</span><p>{Number(report.data.total_money_received).toLocaleString()}</p></div>
            <div className="stat-card stat-opex"><span>OPEX</span><p>{Number(report.data.opex.allocated).toLocaleString()} / {Number(report.data.opex.spent).toLocaleString()}</p></div>
            <div className="stat-card stat-capex"><span>CAPEX</span><p>{Number(report.data.capex.allocated).toLocaleString()} / {Number(report.data.capex.spent).toLocaleString()}</p></div>
          </div>
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead><tr><th>Asset</th><th>Category</th><th>Description</th><th>Allocated</th><th>Spent</th></tr></thead>
                <tbody>
                  {report.data.asset_breakdown.map((row, i) => (
                    <tr key={i}>
                      <td>{row.asset}</td>
                      <td><span className={`badge ${row.category}`}>{row.category.toUpperCase()}</span></td>
                      <td>{row.description}</td>
                      <td>{Number(row.allocated).toLocaleString()}</td>
                      <td>{Number(row.spent).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {(tab === 'overall' || tab === 'leases' || tab === 'assets' || tab === 'budgets') && report && (
        <div className="card">
          <h3>{TABS.find((t) => t.id === tab)?.label}</h3>
          <p className="muted">Reports are exported to Student & Patrick financial report modules via integration API.</p>
          <ul className="feature-list">
            <li><strong>Lease Reports:</strong> /api/integration/reports/leases/?year={year}</li>
            <li><strong>Asset Reports:</strong> /api/integration/reports/assets/</li>
            <li><strong>Budget Reports:</strong> /api/integration/reports/budgets/?year={year}</li>
            <li><strong>Overall Reports:</strong> /api/integration/reports/overall/?year={year}</li>
          </ul>
          <p className="muted">Include header: <code>X-Integration-Key: your-integration-key</code></p>
        </div>
      )}
    </>
  );
}

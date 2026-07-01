import { useEffect, useState } from 'react';
import api from '../api/client';

export default function TenantInvoicesPage() {
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    api.get('/invoices/my-invoices/').then(({ data }) => setInvoices(data));
  }, []);

  return (
    <>
      <div className="page-header"><h2>My Invoices</h2></div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Number</th><th>Property</th><th>Amount</th><th>Issue</th><th>Due</th><th>Status</th></tr></thead>
            <tbody>
              {invoices.length === 0 ? (
                <tr><td colSpan={6} className="muted">No invoices.</td></tr>
              ) : invoices.map((inv) => (
                <tr key={inv.id}>
                  <td>{inv.invoice_number}</td>
                  <td>{inv.property_name}</td>
                  <td>{inv.amount}</td>
                  <td>{inv.issue_date}</td>
                  <td>{inv.due_date}</td>
                  <td><span className={`badge ${inv.status}`}>{inv.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

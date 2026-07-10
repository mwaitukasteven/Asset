import { useEffect, useState } from 'react';
import api from '../api/client';
import { formatMoney } from '../utils/format';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    api.get('/invoices/invoices/').then(({ data }) => setInvoices(data));
  }, []);

  return (
    <>
      <div className="page-header">
        <h2>Invoices</h2>
      </div>
      <div className="card">
        <p className="muted">Invoices are auto-generated when a lease is created.</p>
        <table>
          <thead>
            <tr>
              <th>Number</th>
              <th>Tenant</th>
              <th>Property</th>
              <th>Total Rent</th>
              <th>Bank</th>
              <th>Account</th>
              <th>Issue</th>
              <th>Due</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((inv) => (
              <tr key={inv.id}>
                <td>{inv.invoice_number}</td>
                <td>{inv.tenant_name}</td>
                <td>{inv.property_name}</td>
                <td>{formatMoney(inv.total_rent ?? inv.amount)}</td>
                <td>{inv.bank_name || '—'}</td>
                <td>{inv.bank_account_number || '—'}</td>
                <td>{inv.issue_date}</td>
                <td>{inv.due_date}</td>
                <td>
                  <span className={`badge ${inv.status}`}>{inv.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

import { useEffect, useState } from 'react';
import api from '../api/client';

export default function TenantContractsPage() {
  const [contracts, setContracts] = useState([]);

  useEffect(() => {
    api.get('/leases/my-contracts/').then(({ data }) => setContracts(data));
  }, []);

  return (
    <>
      <div className="page-header">
        <h2>My Lease Contracts</h2>
      </div>
      <div className="card">
        {contracts.length === 0 ? (
          <p className="muted">You have no lease contracts yet.</p>
        ) : (
          <div className="contract-grid">
            {contracts.map((c) => (
              <article className="contract-card" key={c.id}>
                <div className="contract-header">
                  <h3>{c.lease_number || `Contract #${c.id}`}</h3>
                  <span className={`badge ${c.status}`}>{c.status}</span>
                </div>
                <dl>
                  <div><dt>Property</dt><dd>{c.property_name}</dd></div>
                  <div><dt>Unit</dt><dd>{c.unit_number || 'Whole property'}</dd></div>
                  <div><dt>Period</dt><dd>{c.start_date} → {c.end_date}</dd></div>
                  <div><dt>Monthly rent</dt><dd>{c.monthly_rent}</dd></div>
                </dl>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

import { useEffect, useState } from 'react';
import api from '../api/client';

export default function LeaseDashboard() {
  const [stats, setStats] = useState({
    tenants: 0,
    leases: 0,
    activeLeases: 0,
    invoices: 0,
    properties: 0,
  });

  useEffect(() => {
    Promise.all([
      api.get('/tenants/tenants/'),
      api.get('/leases/leases/'),
      api.get('/invoices/invoices/'),
      api.get('/properties/properties/?available_for_lease=true'),
    ]).then(([tenants, leases, invoices, properties]) => {
      const leaseItems = leases.data;
      setStats({
        tenants: tenants.data.length,
        leases: leaseItems.length,
        activeLeases: leaseItems.filter((l) => l.status === 'active').length,
        invoices: invoices.data.length,
        properties: properties.data.length,
      });
    });
  }, []);

  return (
    <>
      <div className="page-header">
        <h2>Lease Officer Dashboard</h2>
      </div>
      <div className="grid-2">
        <div className="card">
          <span className="muted">Registered Tenants</span>
          <p className="stat">{stats.tenants}</p>
        </div>
        <div className="card">
          <span className="muted">Total Leases</span>
          <p className="stat">{stats.leases}</p>
        </div>
        <div className="card">
          <span className="muted">Active Leases</span>
          <p className="stat">{stats.activeLeases}</p>
        </div>
        <div className="card">
          <span className="muted">Leasable Assets</span>
          <p className="stat">{stats.properties}</p>
        </div>
        <div className="card">
          <span className="muted">Invoices Generated</span>
          <p className="stat">{stats.invoices}</p>
        </div>
      </div>
      {/* <div className="card">
        <h3>Module dependency</h3>
        <p className="muted">
          Leases are created against assets registered in the Asset Valuation module. Use the
          Properties page to sync assets from your fellow developer&apos;s system before creating leases.
        </p>
      </div>*/ }
    </>
  );
}

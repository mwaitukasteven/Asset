import { useEffect, useState } from 'react';
import api from '../api/client';

const emptyForm = {
  tenant: '',
  property: '',
  unit: '',
  start_date: '',
  end_date: '',
  monthly_rent: '',
  status: 'active',
};

export default function LeasesPage() {
  const [leases, setLeases] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [properties, setProperties] = useState([]);
  const [units, setUnits] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const load = async () => {
    const [leaseRes, tenantRes, propertyRes] = await Promise.all([
      api.get('/leases/leases/'),
      api.get('/tenants/tenants/'),
      api.get('/properties/properties/?available_for_lease=true'),
    ]);
    setLeases(leaseRes.data);
    setTenants(tenantRes.data);
    setProperties(propertyRes.data);
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!form.property) {
      setUnits([]);
      return;
    }
    api.get(`/properties/units/?property=${form.property}&available=true`).then(({ data }) => {
      setUnits(data);
    });
  }, [form.property]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await api.post('/leases/leases/', {
        ...form,
        tenant: Number(form.tenant),
        property: Number(form.property),
        unit: form.unit ? Number(form.unit) : null,
        monthly_rent: form.monthly_rent,
      });
      setForm(emptyForm);
      load();
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Failed to create lease'));
    }
  };

  const terminateLease = async (id) => {
    await api.patch(`/leases/leases/${id}/`, { status: 'terminated' });
    load();
  };

  const downloadContract = async (id) => {
    const token = localStorage.getItem('access_token');
    const res = await fetch(`/api/leases/leases/${id}/download-contract/`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lease_${id}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="page-header">
        <h2>Lease Agreements</h2>
      </div>
      <div className="card">
        <h3>Create Lease</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Tenant
            <select
              value={form.tenant}
              onChange={(e) => setForm({ ...form, tenant: e.target.value })}
              required
            >
              <option value="">Select tenant</option>
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Asset / Property
            <select
              value={form.property}
              onChange={(e) => setForm({ ...form, property: e.target.value, unit: '' })}
              required
            >
              <option value="">Select property</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.asset_name} ({p.asset_code})
                </option>
              ))}
            </select>
          </label>
          <label>
            Unit (optional)
            <select
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
            >
              <option value="">Whole property</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.unit_number} {u.floor ? `(Floor ${u.floor})` : ''}
                </option>
              ))}
            </select>
          </label>
          <label>
            Start date
            <input
              type="date"
              value={form.start_date}
              onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              required
            />
          </label>
          <label>
            End date
            <input
              type="date"
              value={form.end_date}
              onChange={(e) => setForm({ ...form, end_date: e.target.value })}
              required
            />
          </label>
          <label>
            Monthly rent
            <input
              type="number"
              step="0.01"
              value={form.monthly_rent}
              onChange={(e) => setForm({ ...form, monthly_rent: e.target.value })}
              required
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn" type="submit">
            Create Lease & Generate Invoice
          </button>
        </form>
      </div>
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Contract</th>
              <th>Tenant</th>
              <th>Property</th>
              <th>Unit</th>
              <th>Period</th>
              <th>Rent</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leases.map((l) => (
              <tr key={l.id}>
                <td>{l.lease_number || `LSA-${l.id}`}</td>
                <td>{l.tenant_name}</td>
                <td>{l.property_name}</td>
                <td>{l.unit_number || '—'}</td>
                <td>
                  {l.start_date} → {l.end_date}
                </td>
                <td>{l.monthly_rent}</td>
                <td>
                  <span className={`badge ${l.status}`}>{l.status}</span>
                </td>
                <td>
                  <div className="actions">
                    <button className="btn btn-sm secondary" type="button" onClick={() => downloadContract(l.id)}>Download</button>
                    {l.status === 'active' && (
                      <button className="btn btn-sm danger" type="button" onClick={() => terminateLease(l.id)}>Terminate</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

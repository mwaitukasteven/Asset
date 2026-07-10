import { useEffect, useState, useMemo } from 'react';
import api from '../api/client';
import { formatInputNumber, formatMoney, parseNumber } from '../utils/format';

const emptyForm = {
  tenant: '',
  property: '',
  unit: '',
  unit_description: '',
  start_date: '',
  end_date: '',
  monthly_rent: '',
  bank_name: '',
  bank_account_number: '',
  status: 'active',
};

export default function LeasesPage() {
  const [leases, setLeases] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [properties, setProperties] = useState([]);
  const [units, setUnits] = useState([]);
  const [tenantQuery, setTenantQuery] = useState('');
  const [propertyQuery, setPropertyQuery] = useState('');
  const [floorQuery, setFloorQuery] = useState('');
  const [wholeProperty, setWholeProperty] = useState(true);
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
        unit: null,
        unit_description: form.unit_description,
        monthly_rent: parseNumber(form.monthly_rent),
        bank_name: form.bank_name,
        bank_account_number: form.bank_account_number,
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
    a.download = `lease_${id}.pdf`;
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
            <input placeholder="Search tenant" value={tenantQuery} onChange={(e) => setTenantQuery(e.target.value)} />
            <select
              value={form.tenant}
              onChange={(e) => setForm({ ...form, tenant: e.target.value })}
              required
            >
              <option value="">Select tenant</option>
              {tenants
                .filter((t) => t.full_name.toLowerCase().includes(tenantQuery.toLowerCase()))
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.full_name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Asset / Property
            <input placeholder="Search property" value={propertyQuery} onChange={(e) => setPropertyQuery(e.target.value)} />
            <select
              value={form.property}
              onChange={(e) => setForm({ ...form, property: e.target.value, unit: '' })}
              required
            >
              <option value="">Select property</option>
              {properties
                .filter((p) => p.asset_name.toLowerCase().includes(propertyQuery.toLowerCase()) || p.asset_code.toLowerCase().includes(propertyQuery.toLowerCase()))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.asset_name} ({p.asset_code})
                  </option>
                ))}
            </select>
          </label>
          <label>
            Lease whole property?
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <label><input type="radio" checked={wholeProperty} onChange={() => { setWholeProperty(true); setForm({ ...form, unit: '', unit_description: '' }); }} /> Yes</label>
              <label><input type="radio" checked={!wholeProperty} onChange={() => { setWholeProperty(false); setForm({ ...form, unit: '', unit_description: '' }); }} /> No</label>
            </div>
          </label>

          {!wholeProperty && (
            <label>
              Unit / Space description
              <input
                placeholder="Enter unit or space description"
                value={form.unit_description}
                onChange={(e) => setForm({ ...form, unit_description: e.target.value })}
                required
              />
            </label>
          )}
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
              type="text"
              inputMode="decimal"
              value={formatInputNumber(form.monthly_rent)}
              onChange={(e) => setForm({ ...form, monthly_rent: formatInputNumber(e.target.value) })}
              placeholder="100,000"
              required
            />
          </label>
          <label>
            Bank name
            <input
              type="text"
              value={form.bank_name}
              onChange={(e) => setForm({ ...form, bank_name: e.target.value })}
              placeholder="Bank name"
              required
            />
          </label>
          <label>
            Bank account number
            <input
              type="text"
              value={form.bank_account_number}
              onChange={(e) => setForm({ ...form, bank_account_number: e.target.value })}
              placeholder="Account number"
              required
            />
          </label>
          <div style={{ padding: '0.25rem 0' }}>
            <strong>Estimated total for period: </strong>
            <span>
              {(() => {
                if (!form.start_date || !form.end_date || !form.monthly_rent) return '—';
                const sd = new Date(form.start_date);
                const ed = new Date(form.end_date);
                if (Number.isNaN(sd.getTime()) || Number.isNaN(ed.getTime()) || ed < sd) return '—';
                const months = (() => {
                  const monthDiff = (ed.getFullYear() - sd.getFullYear()) * 12 + (ed.getMonth() - sd.getMonth());
                  if (monthDiff === 0 && ed.getDate() > sd.getDate()) return 1;
                  if (monthDiff > 0 && ed.getDate() < sd.getDate()) return monthDiff - 1;
                  return Math.max(monthDiff, 1);
                })();
                const total = parseNumber(form.monthly_rent) * months;
                return formatMoney(total.toFixed(2));
              })()}
            </span>
          </div>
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
                <td>{l.unit_description || l.unit_number || 'Whole property'}</td>
                <td>
                  {l.start_date} → {l.end_date}
                </td>
                <td>{formatMoney(l.total_rent ?? l.monthly_rent)}</td>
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

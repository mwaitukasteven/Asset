import { useEffect, useState } from 'react';
import api from '../api/client';

const emptyForm = {
  first_name: '',
  last_name: '',
  email: '',
  phone_number: '',
  address: '',
};

export default function TenantsPage() {
  const [tenants, setTenants] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    const { data } = await api.get('/tenants/tenants/');
    setTenants(data);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      const { data } = await api.post('/tenants/tenants/', form);
      setForm(emptyForm);
      setShowForm(false);
      setMessage(
        `Tenant "${data.full_name}" registered. Login: ${data.username}, default password: ${form.last_name.toUpperCase()}`,
      );
      load();
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Failed to register tenant'));
    }
  };

  return (
    <>
      <div className="page-header">
        <h2>Tenants</h2>
        <button className="btn" type="button" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Tenant'}
        </button>
      </div>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      {showForm && (
        <div className="card">
          <h3>Register Tenant</h3>
          <p className="muted">
            A user account and profile are created automatically. Default password is the tenant&apos;s last name in uppercase.
          </p>
          <form className="form-grid form-wide" onSubmit={handleSubmit}>
            <label>
              First name
              <input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} required />
            </label>
            <label>
              Last name
              <input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} required />
            </label>
            <label>
              Email
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </label>
            <label>
              Phone
              <input value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} required />
            </label>
            <label>
              Address
              <textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
            </label>
            <button className="btn" type="submit">Register Tenant</button>
          </form>
        </div>
      )}

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
              </tr>
            </thead>
            <tbody>
              {tenants.length === 0 ? (
                <tr><td colSpan={5} className="muted">No tenants registered yet.</td></tr>
              ) : (
                tenants.map((t) => (
                  <tr key={t.id}>
                    <td>{t.full_name}</td>
                    <td>{t.username}</td>
                    <td>{t.email}</td>
                    <td>{t.phone_number}</td>
                    <td>{t.address}</td>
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

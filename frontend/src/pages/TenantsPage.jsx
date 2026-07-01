import { useEffect, useState } from 'react';
import api from '../api/client';

const emptyForm = { first_name: '', last_name: '', email: '', phone_number: '', address: '' };

export default function TenantsPage() {
  const [tenants, setTenants] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [resetPassword, setResetPassword] = useState('');
  const [notifyTenant, setNotifyTenant] = useState(null);
  const [notifyForm, setNotifyForm] = useState({ title: '', message: '', send_email: true });
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    const { data } = await api.get('/tenants/tenants/');
    setTenants(data);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      const { data } = await api.post('/tenants/tenants/', form);
      setForm(emptyForm);
      setShowForm(false);
      setMessage(`Tenant "${data.full_name}" registered. Login with username "${data.username}" or email "${data.email}". Password: ${data.default_password || form.last_name.toUpperCase()}`);
      load();
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Failed'));
    }
  };

  const openProfile = (tenant) => {
    setSelectedTenant(tenant);
    setEditForm(null);
    setResetPassword('');
    setError('');
  };

  const startEdit = () => {
    setEditForm({
      first_name: selectedTenant.first_name,
      last_name: selectedTenant.last_name,
      email: selectedTenant.email,
      phone_number: selectedTenant.phone_number,
      address: selectedTenant.address,
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.patch(`/tenants/tenants/${selectedTenant.id}/`, editForm);
      setMessage(`Updated profile for ${data.full_name}`);
      setSelectedTenant(data);
      setEditForm(null);
      load();
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Update failed'));
    }
  };

  const handleResetPassword = async () => {
    try {
      const payload = resetPassword ? { new_password: resetPassword } : {};
      const { data } = await api.post(`/tenants/tenants/${selectedTenant.id}/reset-password/`, payload);
      setMessage(`Password reset. Temporary password: ${data.temporary_password}`);
      setResetPassword('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Password reset failed');
    }
  };

  const sendNotification = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/tenants/tenants/${notifyTenant.id}/send-notification/`, notifyForm);
      setMessage(`Notification sent to ${notifyTenant.full_name}`);
      setNotifyTenant(null);
      setNotifyForm({ title: '', message: '', send_email: true });
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Failed'));
    }
  };

  const remindExpiry = async (tenant) => {
    try {
      const { data } = await api.post(`/tenants/tenants/${tenant.id}/remind-lease-expiry/`);
      setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.detail || 'No expiring leases');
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
          <form className="form-grid form-wide" onSubmit={handleSubmit}>
            <label>First name<input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} required /></label>
            <label>Last name<input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} required /></label>
            <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
            <label>Phone<input value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} required /></label>
            <label>Address<textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required /></label>
            <button className="btn" type="submit">Register Tenant</button>
          </form>
        </div>
      )}

      {notifyTenant && (
        <div className="modal-overlay">
          <div className="modal card">
            <h3>Send Notification — {notifyTenant.full_name}</h3>
            <form className="form-grid" onSubmit={sendNotification}>
              <label>Subject<input value={notifyForm.title} onChange={(e) => setNotifyForm({ ...notifyForm, title: e.target.value })} required /></label>
              <label>Message<textarea rows={4} value={notifyForm.message} onChange={(e) => setNotifyForm({ ...notifyForm, message: e.target.value })} required /></label>
              <label className="checkbox-label">
                <input type="checkbox" checked={notifyForm.send_email} onChange={(e) => setNotifyForm({ ...notifyForm, send_email: e.target.checked })} />
                Also send email
              </label>
              <div className="actions">
                <button className="btn" type="submit">Send</button>
                <button className="btn secondary" type="button" onClick={() => setNotifyTenant(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="admin-users-layout">
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Name</th><th>Email</th><th>Phone</th><th>Leases</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {tenants.map((t) => (
                  <tr key={t.id} className={selectedTenant?.id === t.id ? 'row-selected' : ''}>
                    <td>{t.full_name}</td>
                    <td>{t.email}</td>
                    <td>{t.phone_number}</td>
                    <td>{t.active_leases?.length || 0}</td>
                    <td>
                      <div className="actions">
                        <button className="btn btn-sm" type="button" onClick={() => openProfile(t)}>Profile</button>
                        <button className="btn secondary btn-sm" type="button" onClick={() => setNotifyTenant(t)}>Notify</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {selectedTenant && (
          <div className="card profile-panel">
            <div className="card-header-row">
              <h3>Tenant Profile</h3>
              {!editForm && (
                <button className="btn secondary btn-sm" type="button" onClick={startEdit}>Edit</button>
              )}
            </div>

            {editForm ? (
              <form className="form-grid" onSubmit={handleUpdate}>
                <label>First name<input value={editForm.first_name} onChange={(e) => setEditForm({ ...editForm, first_name: e.target.value })} required /></label>
                <label>Last name<input value={editForm.last_name} onChange={(e) => setEditForm({ ...editForm, last_name: e.target.value })} required /></label>
                <label>Email<input type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} required /></label>
                <label>Phone<input value={editForm.phone_number} onChange={(e) => setEditForm({ ...editForm, phone_number: e.target.value })} required /></label>
                <label>Address<textarea value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} required /></label>
                <div className="actions">
                  <button className="btn" type="submit">Save Changes</button>
                  <button className="btn secondary" type="button" onClick={() => setEditForm(null)}>Cancel</button>
                </div>
              </form>
            ) : (
              <>
                <dl className="profile-dl">
                  <div><dt>Username</dt><dd>{selectedTenant.username}</dd></div>
                  <div><dt>Full name</dt><dd>{selectedTenant.full_name}</dd></div>
                  <div><dt>Email</dt><dd>{selectedTenant.email}</dd></div>
                  <div><dt>Phone</dt><dd>{selectedTenant.phone_number}</dd></div>
                  <div><dt>Address</dt><dd>{selectedTenant.address}</dd></div>
                </dl>
                {selectedTenant.active_leases?.length > 0 && (
                  <div className="lease-list-mini">
                    <h4>Active Leases</h4>
                    <ul>
                      {selectedTenant.active_leases.map((l) => (
                        <li key={l.id}>{l.lease_number} — {l.property_name} (ends {l.end_date})</li>
                      ))}
                    </ul>
                    <button className="btn secondary btn-sm" type="button" onClick={() => remindExpiry(selectedTenant)}>
                      Send Expiry Reminder
                    </button>
                  </div>
                )}
              </>
            )}

            <div className="reset-password-section">
              <h4>Reset Password</h4>
              <p className="muted">Leave blank to reset to last name in uppercase.</p>
              <div className="actions">
                <input
                  placeholder="New password (optional)"
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  style={{ flex: 1, padding: '0.55rem', borderRadius: 8, border: '1px solid #cbd5e1' }}
                />
                <button className="btn secondary" type="button" onClick={handleResetPassword}>Reset Password</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

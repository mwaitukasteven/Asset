import { useEffect, useState } from 'react';
import api from '../api/client';

const emptyUser = {
  username: '',
  first_name: '',
  last_name: '',
  email: '',
  role: 'lease_officer',
  phone_number: '',
};

const ROLES = [
  { value: 'admin', label: 'Admin' },
  { value: 'lease_officer', label: 'Lease Officer' },
  { value: 'finance_officer', label: 'Finance Officer' },
  { value: 'tenant', label: 'Tenant' },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyUser);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    const params = {};
    if (search) params.search = search;
    if (roleFilter) params.role = roleFilter;
    const { data } = await api.get('/accounts/users/', { params });
    setUsers(data);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    load();
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.post('/accounts/users/', form);
      setForm(emptyUser);
      setShowForm(false);
      setMessage(`User created. Default password is their last name in uppercase (${form.last_name.toUpperCase()}).`);
      load();
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Failed to create user'));
    }
  };

  const handleDelete = async (id, username) => {
    if (!window.confirm(`Delete user "${username}"?`)) return;
    try {
      await api.delete(`/accounts/users/${id}/`);
      load();
    } catch (err) {
      setError(err.response?.data?.detail || 'Delete failed');
    }
  };

  return (
    <>
      <div className="page-header">
        <h2>Manage Users</h2>
        <button className="btn" type="button" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add User'}
        </button>
      </div>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      {showForm && (
        <div className="card">
          <h3>Add User</h3>
          <form className="form-grid form-wide" onSubmit={handleCreate}>
            <label>
              Username
              <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
            </label>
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
              Role
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </label>
            <label>
              Phone
              <input value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} />
            </label>
            <p className="muted">Default password: last name in UPPERCASE. User must change on first login.</p>
            <button className="btn" type="submit">Create User</button>
          </form>
        </div>
      )}

      <div className="card">
        <form className="toolbar" onSubmit={handleSearch}>
          <input
            placeholder="Search users…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">All roles</option>
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
          <button className="btn secondary" type="submit">Search</button>
        </form>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Must change pwd</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.username}</td>
                  <td>{u.first_name} {u.last_name}</td>
                  <td>{u.email}</td>
                  <td><span className="badge">{u.role.replace(/_/g, ' ')}</span></td>
                  <td>{u.must_change_password ? 'Yes' : 'No'}</td>
                  <td>
                    <button className="btn danger btn-sm" type="button" onClick={() => handleDelete(u.id, u.username)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

const ROLES = ['admin', 'lease_officer', 'finance_officer', 'tenant'];

export default function AdminDashboard() {
  const [stats, setStats] = useState({ total: 0, byRole: {} });

  useEffect(() => {
    api.get('/accounts/users/').then(({ data }) => {
      const byRole = {};
      ROLES.forEach((r) => { byRole[r] = 0; });
      data.forEach((u) => { byRole[u.role] = (byRole[u.role] || 0) + 1; });
      setStats({ total: data.length, byRole });
    });
  }, []);

  return (
    <>
      <div className="page-header">
        <h2>Admin Dashboard</h2>
        <Link to="/admin/users" className="btn">
          Manage Users
        </Link>
      </div>
      <div className="grid-2">
        <div className="card">
          <span className="muted">Total users</span>
          <p className="stat">{stats.total}</p>
        </div>
        {ROLES.map((role) => (
          <div className="card" key={role}>
            <span className="muted">{role.replace(/_/g, ' ')}</span>
            <p className="stat">{stats.byRole[role] || 0}</p>
          </div>
        ))}
      </div>
      <div className="card">
        <h3>Admin capabilities</h3>
        <ul className="feature-list">
          <li>Add and delete system users</li>
          <li>View all users and their roles</li>
          <li>Search users by name, email, or username</li>
          <li>Oversee lease, budget, and financial modules</li>
        </ul>
      </div>
    </>
  );
}

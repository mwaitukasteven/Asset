import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

export default function TenantDashboard() {
  const [profile, setProfile] = useState(null);
  const [contracts, setContracts] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/tenants/profile/me/'),
      api.get('/leases/my-contracts/'),
      api.get('/notifications/'),
    ]).then(([prof, leases, notifs]) => {
      setProfile(prof.data);
      setContracts(leases.data);
      setNotifications(notifs.data.filter((n) => !n.is_read).slice(0, 5));
    }).catch(() => {});
  }, []);

  return (
    <>
      <div className="page-header">
        <h2>Welcome, {profile?.full_name || 'Tenant'}</h2>
      </div>
      <div className="grid-2">
        <div className="card">
          <span className="muted">Active contracts</span>
          <p className="stat">{contracts.filter((c) => c.status === 'active').length}</p>
        </div>
        <div className="card">
          <span className="muted">Unread notifications</span>
          <p className="stat">{notifications.length}</p>
        </div>
      </div>
      <div className="card">
        <h3>Quick links</h3>
        <div className="actions">
          <Link to="/tenant/contracts" className="btn">View contracts</Link>
          <Link to="/tenant/notifications" className="btn secondary">Notifications</Link>
        </div>
      </div>
      {notifications.length > 0 && (
        <div className="card">
          <h3>Recent notifications</h3>
          <ul className="notification-list">
            {notifications.map((n) => (
              <li key={n.id}>
                <strong>{n.title}</strong>
                <p className="muted">{n.message}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

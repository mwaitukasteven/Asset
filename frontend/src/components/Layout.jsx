import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { role, username, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const adminLinks = [
    { to: '/admin', label: 'Admin Dashboard' },
    { to: '/admin/users', label: 'Manage Users' },
    { to: '/reports', label: 'Financial Reports' },
  ];

  const leaseLinks = [
    { to: '/lease', label: 'Lease Dashboard' },
    { to: '/tenants', label: 'Tenants' },
    { to: '/leases', label: 'Leases' },
    { to: '/properties', label: 'Assets / Properties' },
    { to: '/invoices', label: 'Invoices' },
    { to: '/reports', label: 'Financial Reports' },
  ];

  const budgetLinks = [
    { to: '/budgets', label: 'Budget Dashboard' },
    { to: '/budgets/manage', label: 'Manage Budgets' },
    { to: '/reports', label: 'Financial Reports' },
  ];

  const tenantLinks = [
    { to: '/tenant', label: 'My Dashboard' },
    { to: '/tenant/contracts', label: 'My Contracts' },
    { to: '/tenant/notifications', label: 'Notifications' },
  ];

  let links = leaseLinks;
  if (role === 'finance_officer') links = budgetLinks;
  else if (role === 'tenant') links = tenantLinks;
  else if (role === 'admin') links = [...adminLinks, ...leaseLinks, ...budgetLinks];

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="app-shell">
      <button
        type="button"
        className="menu-toggle"
        aria-label="Toggle menu"
        onClick={() => setMenuOpen((o) => !o)}
      >
        ☰
      </button>
      {menuOpen && (
        <button type="button" className="sidebar-overlay" aria-label="Close menu" onClick={closeMenu} />
      )}
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <h1>Asset Management</h1>
        <p>
          {username} · {role?.replace(/_/g, ' ')}
        </p>
        <nav>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={closeMenu}
              className={({ isActive }) => (isActive ? 'active' : undefined)}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <button className="btn secondary logout-btn" type="button" onClick={logout}>
          Logout
        </button>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}

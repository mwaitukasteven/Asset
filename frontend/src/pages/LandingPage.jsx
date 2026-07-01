import { Link, Navigate } from 'react-router-dom';
import { useAuth, roleHome } from '../context/AuthContext';

export default function LandingPage() {
  const { isAuthenticated, role } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={roleHome(role) || '/dashboard'} replace />;
  }

  return (
    <div className="landing">
      <header className="landing-header">
        <div className="landing-brand">
          <span className="brand-icon">◈</span>
          <div>
            <h1>FINANCIAL MANAGEMENT SYSTEM</h1>
            <p>Integrated Asset, Lease & Budget Platform</p>
          </div>
        </div>
        <div className="landing-actions">
          <Link to="/login" className="btn btn-glow">Sign In</Link>
        </div>
      </header>

      <section className="landing-hero landing-hero-single">
        <div className="hero-content">
          <span className="hero-badge">Enterprise Financial Platform</span>
          <h2>Manage assets, leases, tenants & budgets in one unified system</h2>
          <p>
            A collaborative platform connecting Asset Managers, Lease Officers, Finance Officers,
            and Tenants — with integrated reporting for comprehensive financial oversight.
          </p>
          <Link to="/login" className="btn btn-large btn-glow">Get Started →</Link>
        </div>
      </section>

      <section className="landing-reports">
        <h3>Integrated Reporting</h3>
        <p>All transactions flow back to Student & Patrick modules for:</p>
        <div className="report-tags">
          {['Lease Reports', 'Asset Reports', 'Budget Reports', 'Overall Financial Reports'].map((r) => (
            <span key={r} className="report-tag">{r}</span>
          ))}
        </div>
      </section>

      <footer className="landing-footer">
        <p>Financial Management System · Asset · Lease · Budget · Reports</p>
      </footer>
    </div>
  );
}

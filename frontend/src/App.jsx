import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth, roleHome } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ChangePassword from './pages/ChangePassword';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsersPage from './pages/AdminUsersPage';
import LeaseDashboard from './pages/LeaseDashboard';
import TenantsPage from './pages/TenantsPage';
import LeasesPage from './pages/LeasesPage';
import PropertiesPage from './pages/PropertiesPage';
import InvoicesPage from './pages/InvoicesPage';
import BudgetDashboard from './pages/BudgetDashboard';
import BudgetsPage from './pages/BudgetsPage';
import TenantDashboard from './pages/TenantDashboard';
import TenantContractsPage from './pages/TenantContractsPage';
import TenantNotificationsPage from './pages/TenantNotificationsPage';
import FinancialReportsPage from './pages/FinancialReportsPage';

function HomeRedirect() {
  const { role } = useAuth();
  return <Navigate to={roleHome(role)} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route
        path="/change-password"
        element={
          <ProtectedRoute skipPasswordCheck>
            <ChangePassword />
          </ProtectedRoute>
        }
      />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<HomeRedirect />} />
        <Route path="admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsersPage /></ProtectedRoute>} />
        <Route path="lease" element={<ProtectedRoute roles={['lease_officer', 'admin']}><LeaseDashboard /></ProtectedRoute>} />
        <Route path="tenants" element={<ProtectedRoute roles={['lease_officer', 'admin']}><TenantsPage /></ProtectedRoute>} />
        <Route path="leases" element={<ProtectedRoute roles={['lease_officer', 'admin']}><LeasesPage /></ProtectedRoute>} />
        <Route path="properties" element={<ProtectedRoute roles={['lease_officer', 'admin']}><PropertiesPage /></ProtectedRoute>} />
        <Route path="invoices" element={<ProtectedRoute roles={['lease_officer', 'admin']}><InvoicesPage /></ProtectedRoute>} />
        <Route path="budgets" element={<ProtectedRoute roles={['finance_officer', 'admin']}><BudgetDashboard /></ProtectedRoute>} />
        <Route path="budgets/manage" element={<ProtectedRoute roles={['finance_officer', 'admin']}><BudgetsPage /></ProtectedRoute>} />
        <Route path="reports" element={<ProtectedRoute roles={['admin', 'lease_officer', 'finance_officer']}><FinancialReportsPage /></ProtectedRoute>} />
        <Route path="tenant" element={<ProtectedRoute roles={['tenant']}><TenantDashboard /></ProtectedRoute>} />
        <Route path="tenant/contracts" element={<ProtectedRoute roles={['tenant']}><TenantContractsPage /></ProtectedRoute>} />
        <Route path="tenant/notifications" element={<ProtectedRoute roles={['tenant']}><TenantNotificationsPage /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

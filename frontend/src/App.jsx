import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth, roleHome } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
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
import PaymentConfirmationsPage from './pages/PaymentConfirmationsPage';
import BudgetDashboard from './pages/BudgetDashboard';
import BudgetPlansPage from './pages/BudgetPlansPage';
import BudgetLinesPage from './pages/BudgetLinesPage';
import ExpensesPage from './pages/ExpensesPage';
import FinancePaymentsPage from './pages/FinancePaymentsPage';
import TenantDashboard from './pages/TenantDashboard';
import TenantContractsPage from './pages/TenantContractsPage';
import TenantInvoicesPage from './pages/TenantInvoicesPage';
import TenantNotificationsPage from './pages/TenantNotificationsPage';
import FinancialReportsPage from './pages/FinancialReportsPage';

function DashboardRedirect() {
  const { role } = useAuth();
  return <Navigate to={roleHome(role)} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/change-password" element={<ProtectedRoute skipPasswordCheck><ChangePassword /></ProtectedRoute>} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="dashboard" element={<DashboardRedirect />} />
        <Route path="admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsersPage /></ProtectedRoute>} />
        <Route path="lease" element={<ProtectedRoute roles={['lease_officer']}><LeaseDashboard /></ProtectedRoute>} />
        <Route path="tenants" element={<ProtectedRoute roles={['lease_officer']}><TenantsPage /></ProtectedRoute>} />
        <Route path="leases" element={<ProtectedRoute roles={['lease_officer']}><LeasesPage /></ProtectedRoute>} />
        <Route path="properties" element={<ProtectedRoute roles={['lease_officer']}><PropertiesPage /></ProtectedRoute>} />
        <Route path="invoices" element={<ProtectedRoute roles={['lease_officer']}><InvoicesPage /></ProtectedRoute>} />
        <Route path="payment-confirmations" element={<ProtectedRoute roles={['lease_officer']}><PaymentConfirmationsPage /></ProtectedRoute>} />
        <Route path="budgets" element={<ProtectedRoute roles={['finance_officer']}><BudgetDashboard /></ProtectedRoute>} />
        <Route path="budgets/plans" element={<ProtectedRoute roles={['finance_officer']}><BudgetPlansPage /></ProtectedRoute>} />
        <Route path="budgets/lines" element={<ProtectedRoute roles={['finance_officer']}><BudgetLinesPage /></ProtectedRoute>} />
        <Route path="expenses" element={<ProtectedRoute roles={['finance_officer']}><ExpensesPage /></ProtectedRoute>} />
        <Route path="finance/payments" element={<ProtectedRoute roles={['finance_officer']}><FinancePaymentsPage /></ProtectedRoute>} />
        <Route path="reports" element={<ProtectedRoute roles={['lease_officer', 'finance_officer']}><FinancialReportsPage /></ProtectedRoute>} />
        <Route path="tenant" element={<ProtectedRoute roles={['tenant']}><TenantDashboard /></ProtectedRoute>} />
        <Route path="tenant/contracts" element={<ProtectedRoute roles={['tenant']}><TenantContractsPage /></ProtectedRoute>} />
        <Route path="tenant/invoices" element={<ProtectedRoute roles={['tenant']}><TenantInvoicesPage /></ProtectedRoute>} />
        <Route path="tenant/notifications" element={<ProtectedRoute roles={['tenant']}><TenantNotificationsPage /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

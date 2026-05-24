import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Dashboard Pages
import DashboardPage from './pages/DashboardPage';
import PropertiesListPage from './pages/properties/PropertiesListPage';
import PropertyDetailPage from './pages/properties/PropertyDetailPage';
import TenantsListPage from './pages/tenants/TenantsListPage';
import LeasesListPage from './pages/leases/LeasesListPage';
import PaymentsListPage from './pages/payments/PaymentsListPage';
import MaintenanceListPage from './pages/maintenance/MaintenanceListPage';
import NotificationsPage from './pages/notifications/NotificationsPage';
import DocumentsPage from './pages/documents/DocumentsPage';
import ProfilePage from './pages/settings/ProfilePage';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Routes */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<DashboardPage />} />
          <Route path="/properties" element={<PropertiesListPage />} />
          <Route path="/properties/:id" element={<PropertyDetailPage />} />
          <Route path="/tenants" element={<TenantsListPage />} />
          <Route path="/leases" element={<LeasesListPage />} />
          <Route path="/payments" element={<PaymentsListPage />} />
          <Route path="/maintenance" element={<MaintenanceListPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/documents" element={<DocumentsPage />} />
          <Route path="/settings" element={<ProfilePage />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}

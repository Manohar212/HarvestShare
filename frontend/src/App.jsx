import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppDataProvider } from './context/AppDataContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useAuth } from './hooks/useAuth';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { DonorDashboardPage } from './pages/donor/DonorDashboardPage';
import { CreateDonationPage } from './pages/donor/CreateDonationPage';
import { MyDonationsPage } from './pages/donor/MyDonationsPage';
import { DonorDonationDetailsPage } from './pages/donor/DonorDonationDetailsPage';
import { DonorRequestsPage } from './pages/donor/DonorRequestsPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { PendingApprovalsPage } from './pages/admin/PendingApprovalsPage';
import { AllDonationsPage } from './pages/admin/AllDonationsPage';
import { UsersManagementPage } from './pages/admin/UsersManagementPage';
import { AdminRequestsPage } from './pages/admin/AdminRequestsPage';
import { ActivityOverviewPage } from './pages/admin/ActivityOverviewPage';
import { RecipientDashboardPage } from './pages/recipient/RecipientDashboardPage';
import { BrowseFoodPage } from './pages/recipient/BrowseFoodPage';
import { RecipientFoodDetailsPage } from './pages/recipient/RecipientFoodDetailsPage';
import { MyCollectionRequestsPage } from './pages/recipient/MyCollectionRequestsPage';
import { CollectionHistoryPage } from './pages/recipient/CollectionHistoryPage';

function GuestOnly({ children }) {
  const { user, isAuthenticated } = useAuth();
  if (isAuthenticated && user) {
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/login"
        element={
          <GuestOnly>
            <LoginPage />
          </GuestOnly>
        }
      />
      <Route
        path="/register"
        element={
          <GuestOnly>
            <RegisterPage />
          </GuestOnly>
        }
      />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route
        path="/donor/dashboard"
        element={
          <ProtectedRoute allowedRoles={['donor']}>
            <DonorDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/create"
        element={
          <ProtectedRoute allowedRoles={['donor']}>
            <CreateDonationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/edit/:id"
        element={
          <ProtectedRoute allowedRoles={['donor']}>
            <CreateDonationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/donations"
        element={
          <ProtectedRoute allowedRoles={['donor']}>
            <MyDonationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/donations/:id"
        element={
          <ProtectedRoute allowedRoles={['donor']}>
            <DonorDonationDetailsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/requests"
        element={
          <ProtectedRoute allowedRoles={['donor']}>
            <DonorRequestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/profile"
        element={
          <ProtectedRoute allowedRoles={['donor']}>
            <ProfileSettingsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/approvals"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <PendingApprovalsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/donations"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AllDonationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <UsersManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/requests"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminRequestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/activity"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <ActivityOverviewPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/recipient/dashboard"
        element={
          <ProtectedRoute allowedRoles={['recipient']}>
            <RecipientDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recipient/browse"
        element={
          <ProtectedRoute allowedRoles={['recipient']}>
            <BrowseFoodPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recipient/food/:id"
        element={
          <ProtectedRoute allowedRoles={['recipient']}>
            <RecipientFoodDetailsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recipient/requests"
        element={
          <ProtectedRoute allowedRoles={['recipient']}>
            <MyCollectionRequestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recipient/history"
        element={
          <ProtectedRoute allowedRoles={['recipient']}>
            <CollectionHistoryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recipient/profile"
        element={
          <ProtectedRoute allowedRoles={['recipient']}>
            <ProfileSettingsPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppDataProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AppDataProvider>
    </ToastProvider>
  );
}

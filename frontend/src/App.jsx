import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import './i18n'

// Layouts
import MainLayout from './components/layout/MainLayout'
import AdminLayout from './components/layout/AdminLayout'

// Public Pages
import HomePage from './pages/HomePage'
import PropertiesPage from './pages/PropertiesPage'
import PropertyDetailPage from './pages/PropertyDetailPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import AuthCallback from './pages/AuthCallback'

// Protected Pages
import DashboardPage from './pages/DashboardPage'
import FavoritesPage from './pages/FavoritesPage'
import MessagesPage from './pages/MessagesPage'
import MyPropertiesPage from './pages/MyPropertiesPage'
import CreatePropertyPage from './pages/CreatePropertyPage'
import EditPropertyPage from './pages/EditPropertyPage'
import ProfilePage from './pages/ProfilePage'
import VisitsPage from './pages/VisitsPage'

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminProperties from './pages/admin/AdminProperties'
import AdminUsers from './pages/admin/AdminUsers'
import AdminAnalytics from './pages/admin/AdminAnalytics'
import AdminBulkEmail from './pages/admin/AdminBulkEmail'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 1000 * 60 * 5, retry: 1 },
  },
})

function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

function AdminRoute({ children }) {
  const { user, isAdmin } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}

function PublisherRoute({ children }) {
  const { user, canPublish } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (!canPublish) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: { borderRadius: '12px', fontFamily: 'Outfit, sans-serif' },
              success: { iconTheme: { primary: '#1B7A3E', secondary: '#fff' } },
            }}
          />
          <Routes>
            {/* Auth */}
            <Route path="/login"  element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/auth/callback" element={<AuthCallback />} />

            {/* Admin */}
            <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="properties" element={<AdminProperties />} />
              <Route path="users"      element={<AdminUsers />} />
              <Route path="analytics"  element={<AdminAnalytics />} />
              <Route path="bulk-email" element={<AdminBulkEmail />} />
            </Route>

            {/* Main Site */}
            <Route path="/" element={<MainLayout />}>
              <Route index element={<HomePage />} />
              <Route path="properties"         element={<PropertiesPage />} />
              <Route path="properties/:id"     element={<PropertyDetailPage />} />
              <Route path="auth/callback"      element={<AuthCallback />} />

              {/* Protected */}
              <Route path="dashboard"   element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
              <Route path="favorites"   element={<PrivateRoute><FavoritesPage /></PrivateRoute>} />
              <Route path="messages"    element={<PrivateRoute><MessagesPage /></PrivateRoute>} />
              <Route path="visits"      element={<PrivateRoute><VisitsPage /></PrivateRoute>} />
              <Route path="profile"     element={<PrivateRoute><ProfilePage /></PrivateRoute>} />

              {/* Publisher */}
              <Route path="my-properties" element={<PublisherRoute><MyPropertiesPage /></PublisherRoute>} />
              <Route path="properties/create" element={<PublisherRoute><CreatePropertyPage /></PublisherRoute>} />
              <Route path="properties/:id/edit" element={<PublisherRoute><EditPropertyPage /></PublisherRoute>} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}

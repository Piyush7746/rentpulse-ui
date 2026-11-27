import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { OrganizationProvider, useOrganization } from './contexts/OrganizationContext'
import { AdminProvider } from './contexts/AdminContext'
import LandingPage from './pages/LandingPage'
import AboutPage from './pages/AboutPage'
import PropertiesPage from './pages/PropertiesPage'
import ContactPage from './pages/ContactPage'
import LandlordsPage from './pages/LandlordsPage'
import RentersPage from './pages/RentersPage'
import RentReportPage from './pages/RentReportPage'
import AuthForm from './components/Auth/AuthForm'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'
import TenantPortalView from './components/TenantPortal/TenantPortalView'
import PublicApplication from './pages/PublicApplication'
import PublicLeaseReview from './pages/PublicLeaseReview'
import TermsPage from './pages/TermsPage'
import PrivacyPolicyPage from './pages/PrivacyPolicyPage'
import NotificationContainer from './components/Common/NotificationContainer'
import { SocketProvider } from './contexts/SocketContext'
import PaymentSuccess from './pages/tenant/PaymentSuccess'
import PaymentCancel from './pages/tenant/PaymentCancel'
import TenantConsentPage from './pages/TenantConsentPage'
import LandlordSubmitPage from './pages/LandlordSubmitPage'
import DocumentViewPage from './pages/DocumentViewPage'
import ErrorBoundary from './components/Common/ErrorBoundary'


const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return user ? children : <Navigate to="/auth" />
}

const LandlordRoute = ({ children }) => {
  const { user, loading: authLoading } = useAuth()
  const { loading: orgLoading } = useOrganization()

  if (authLoading || orgLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!user) return <Navigate to="/auth" />

  // Check if user is a landlord, if not redirect to tenant portal
  const userType = user.user_metadata?.user_type || 'landlord'
  if (userType === 'tenant') {
    return <Navigate to="/tenant-portal" />
  }

  return children
}

const TenantRoute = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!user) return <Navigate to="/auth" />

  // Allow both landlords and tenants to access tenant portal
  // Landlords might want to see what tenants see
  return children
}
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (user) {
    // If it's a password recovery link, don't redirect to dashboard
    if (window.location.hash.includes('type=recovery')) {
      return children
    }
    const userType = user.user_metadata?.user_type || 'landlord'
    return <Navigate to={userType === 'tenant' ? '/tenant-portal' : '/dashboard'} />
  }

  return children
}



import ScrollToTop from './components/Common/ScrollToTop'

function App() {
  return (
    <AuthProvider>
      <OrganizationProvider>
        <ErrorBoundary>
          <AdminProvider>
            <SocketProvider>
              <Router>
              <ScrollToTop />
              <NotificationContainer />
              <Routes>
                {/* Routes */}
                <Route
                  path="/"
                  element={<LandingPage />}
                />
                <Route
                  path="/about"
                  element={<AboutPage />}
                />
                <Route path="/landlords" element={<LandlordsPage />} />
                <Route path="/renters" element={<RentersPage />} />
                <Route path="/rent-report" element={<RentReportPage />} />
                <Route
                  path="/properties"
                  element={<PropertiesPage />}
                />
                <Route
                  path="/contact"
                  element={<ContactPage />}
                />
                <Route
                  path="/terms"
                  element={<TermsPage />}
                />
                <Route
                  path="/privacy"
                  element={<PrivacyPolicyPage />}
                />
                <Route
                  path="/auth"
                  element={
                    <PublicRoute>
                      <AuthForm />
                    </PublicRoute>
                  }
                />
                <Route
                  path="/dashboard"
                  element={
                    <LandlordRoute>
                      <Dashboard />
                    </LandlordRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/apply"
                  element={
                    <PublicApplication />
                  }
                />
                <Route
                  path="/lease/:leaseId/review"
                  element={
                    <PublicLeaseReview />
                  }
                />
                <Route
                  path="/rental-history/consent/:token"
                  element={
                    <TenantConsentPage />
                  }
                />
                <Route
                  path="/rental-history/submit/:token"
                  element={
                    <LandlordSubmitPage />
                  }
                />
                <Route
                  path="/tenant-portal"
                  element={
                    <TenantRoute>
                      <TenantPortalView />
                    </TenantRoute>
                  }
                />
                <Route
                  path="/tenant/payment-success"
                  element={
                    <TenantRoute>
                      <PaymentSuccess />
                    </TenantRoute>
                  }
                />
                <Route
                  path="/tenant/payment-cancel"
                  element={
                    <TenantRoute>
                      <PaymentCancel />
                    </TenantRoute>
                  }
                />
                <Route
                  path="/documents/view/:id"
                  element={
                    <ProtectedRoute>
                      <DocumentViewPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </Router>
          </SocketProvider>
        </AdminProvider>
      </ErrorBoundary>
      </OrganizationProvider>
    </AuthProvider>
  )
}

export default App
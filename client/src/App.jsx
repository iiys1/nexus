import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, GuestRoute } from './components/ui/RouteGuards';
import './i18n';

// Public pages
import LandingPage   from './pages/public/LandingPage';
import LoginPage     from './pages/public/LoginPage';
import RegisterPage  from './pages/public/RegisterPage';
import AdminLoginPage from './pages/public/AdminLoginPage';
import VerifyEmailPage from './pages/public/VerifyEmailPage';
import { ForgotPasswordPage, ResetPasswordPage } from './pages/public/PasswordPages';

// Client portal
import ClientLayout    from './pages/client/ClientLayout';
import DashboardHome   from './pages/client/DashboardHome';
import InvoicesPage    from './pages/client/InvoicesPage';
import { TicketsPage, NewTicketPage, TicketDetailPage } from './pages/client/TicketsPage';
import { SitePage, ProfilePage } from './pages/client/SiteAndProfile';

// Admin portal
import AdminLayout    from './pages/admin/AdminLayout';
import AdminOverview  from './pages/admin/AdminOverview';
import { AdminClients, AdminClientDetail, AdminInvoices, AdminDeployment, AdminQuotes } from './pages/admin/AdminPages';
import { AdminTickets, AdminTicketDetail } from './pages/admin/AdminTickets';

const savedLang = localStorage.getItem('lang') || 'en';
document.documentElement.dir  = savedLang === 'ar' ? 'rtl' : 'ltr';
document.documentElement.lang = savedLang;

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1A1A2E',
              color: '#E8E8FF',
              border: '1px solid rgba(0,245,255,0.15)',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '12px',
              borderRadius: '12px',
            },
            success: { iconTheme: { primary: '#00F5FF', secondary: '#050510' } },
            error:   { iconTheme: { primary: '#FF006E', secondary: '#050510' } },
          }}
        />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/verify-email"    element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password"  element={<ResetPasswordPage />} />
          <Route path="/login"       element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/register"    element={<GuestRoute><RegisterPage /></GuestRoute>} />
          <Route path="/admin/login" element={<GuestRoute><AdminLoginPage /></GuestRoute>} />

          <Route path="/dashboard" element={<ProtectedRoute role="client"><ClientLayout /></ProtectedRoute>}>
            <Route index           element={<DashboardHome />} />
            <Route path="site"     element={<SitePage />} />
            <Route path="invoices" element={<InvoicesPage />} />
            <Route path="tickets"  element={<TicketsPage />} />
            <Route path="tickets/new" element={<NewTicketPage />} />
            <Route path="tickets/:id" element={<TicketDetailPage />} />
            <Route path="profile"  element={<ProfilePage />} />
          </Route>

          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
            <Route index              element={<AdminOverview />} />
            <Route path="clients"     element={<AdminClients />} />
            <Route path="clients/:id" element={<AdminClientDetail />} />
            <Route path="invoices"    element={<AdminInvoices />} />
            <Route path="tickets"     element={<AdminTickets />} />
            <Route path="tickets/:id" element={<AdminTicketDetail />} />
            <Route path="deployment"  element={<AdminDeployment />} />
            <Route path="quotes"      element={<AdminQuotes />} />
          </Route>

          <Route path="*" element={
            <div className="min-h-screen bg-void flex items-center justify-center text-center px-4">
              <div>
                <div className="font-display font-black text-8xl text-cyan/20 mb-4">404</div>
                <h1 className="font-display font-bold text-2xl text-ghost mb-2">Page Not Found</h1>
                <p className="text-muted mb-6">This page doesn't exist in our universe.</p>
                <a href="/" className="neon-btn inline-block">Back to Home</a>
              </div>
            </div>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

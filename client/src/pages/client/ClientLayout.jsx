import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Globe, FileText, Headphones,
  User, LogOut, Menu, X, ChevronRight
} from 'lucide-react';

const NAV = [
  { to: '/dashboard',          icon: LayoutDashboard, labelKey: 'dashboard.welcome' },
  { to: '/dashboard/site',     icon: Globe,           labelKey: 'dashboard.siteStatus' },
  { to: '/dashboard/invoices', icon: FileText,        labelKey: 'dashboard.invoices' },
  { to: '/dashboard/tickets',  icon: Headphones,      labelKey: 'dashboard.tickets' },
  { to: '/dashboard/profile',  icon: User,            labelKey: 'nav.profile' },
];

const NAV_LABELS = {
  'dashboard.welcome':    'Overview',
  'dashboard.siteStatus': 'My Website',
  'dashboard.invoices':   'Invoices',
  'dashboard.tickets':    'Support',
  'nav.profile':          'Profile',
};

export default function ClientLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { t }    = useTranslation();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  const Sidebar = () => (
    <aside className={`
      fixed inset-y-0 start-0 z-40 w-64 flex flex-col
      bg-navy/95 backdrop-blur-md border-e border-cyan/10
      transition-transform duration-300
      ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0
    `}>
      {/* Logo */}
      <div className="p-6 border-b border-cyan/10 flex items-center justify-between">
        <Link to="/" className="font-display font-bold text-xl">
          <span className="text-cyan">Web</span><span className="text-ghost">Craft</span><span className="text-plasma">.</span>
        </Link>
        <button className="lg:hidden text-muted hover:text-ghost" onClick={() => setOpen(false)}>
          <X size={18} />
        </button>
      </div>

      {/* User info */}
      <div className="p-4 mx-4 mt-4 rounded-xl bg-glass/60 border border-cyan/10 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-neon-gradient flex items-center justify-center text-void font-display font-bold text-sm">
            {user?.full_name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-ghost text-sm font-medium truncate">{user?.full_name}</p>
            <p className="text-muted text-xs truncate">{user?.company_name || 'Client'}</p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        {NAV.map(({ to, icon: Icon, labelKey }) => (
          <NavLink key={to} to={to} end={to === '/dashboard'}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200
              ${isActive
                ? 'bg-cyan/10 text-cyan border border-cyan/20'
                : 'text-muted hover:text-ghost hover:bg-glass/60'
              }
            `}
            onClick={() => setOpen(false)}>
            <Icon size={16} />
            <span className="font-mono text-xs tracking-wide">{NAV_LABELS[labelKey]}</span>
            <ChevronRight size={12} className="ms-auto opacity-40" />
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-cyan/10">
        <button onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-muted hover:text-alert hover:bg-alert/5 transition-all duration-200">
          <LogOut size={16} />
          <span className="font-mono text-xs tracking-wide">{t('nav.logout')}</span>
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-void flex">
      <Sidebar />

      {/* Overlay for mobile */}
      {open && (
        <div className="fixed inset-0 z-30 bg-void/60 lg:hidden" onClick={() => setOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 lg:ms-64 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-navy/80 backdrop-blur-md border-b border-cyan/10 px-6 py-4 flex items-center gap-4">
          <button className="lg:hidden text-muted hover:text-ghost" onClick={() => setOpen(true)}>
            <Menu size={20} />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan animate-pulse" />
            <span className="text-xs font-mono text-muted">Client Portal</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

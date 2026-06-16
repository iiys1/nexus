import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Users, FileText, Headphones,
  Rocket, MessageSquare, ShieldCheck, LogOut, Menu, X, ChevronRight
} from 'lucide-react';

const NAV = [
  { to: '/admin',             icon: LayoutDashboard, label: 'Overview',    end: true },
  { to: '/admin/clients',     icon: Users,           label: 'Clients' },
  { to: '/admin/invoices',    icon: FileText,        label: 'Invoices' },
  { to: '/admin/tickets',     icon: Headphones,      label: 'Support' },
  { to: '/admin/deployment',  icon: Rocket,          label: 'Deployment' },
  { to: '/admin/quotes',      icon: MessageSquare,   label: 'Quotes' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const handleLogout = () => { logout(); navigate('/admin/login'); };

  const Sidebar = () => (
    <aside className={`
      fixed inset-y-0 start-0 z-40 w-64 flex flex-col
      bg-navy/98 backdrop-blur-md border-e border-plasma/15
      transition-transform duration-300
      ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0
    `}>
      {/* Logo */}
      <div className="p-6 border-b border-plasma/15 flex items-center justify-between">
        <Link to="/admin" className="font-display font-bold text-xl">
          <span className="text-cyan">Web</span><span className="text-ghost">Craft</span>
          <span className="ms-2 text-xs font-mono text-plasma border border-plasma/40 px-1.5 py-0.5 rounded">ADMIN</span>
        </Link>
        <button className="lg:hidden text-muted hover:text-ghost" onClick={() => setOpen(false)}>
          <X size={18} />
        </button>
      </div>

      {/* Admin badge */}
      <div className="p-4 mx-4 mt-4 rounded-xl bg-plasma/5 border border-plasma/20 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-plasma-gradient flex items-center justify-center text-white font-display font-bold text-sm">
            {user?.full_name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-ghost text-sm font-medium truncate">{user?.full_name}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <ShieldCheck size={10} className="text-plasma" />
              <span className="text-plasma text-xs font-mono">Administrator</span>
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        {NAV.map(({ to, icon: Icon, label, end }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200
              ${isActive
                ? 'bg-plasma/10 text-plasma border border-plasma/25'
                : 'text-muted hover:text-ghost hover:bg-glass/60'
              }
            `}
            onClick={() => setOpen(false)}>
            <Icon size={16} />
            <span className="font-mono text-xs tracking-wide">{label}</span>
            <ChevronRight size={12} className="ms-auto opacity-40" />
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-plasma/15">
        <button onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-muted hover:text-alert hover:bg-alert/5 transition-all">
          <LogOut size={16} />
          <span className="font-mono text-xs tracking-wide">Logout</span>
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-void flex">
      <Sidebar />
      {open && <div className="fixed inset-0 z-30 bg-void/60 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="flex-1 lg:ms-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 bg-navy/80 backdrop-blur-md border-b border-plasma/15 px-6 py-4 flex items-center gap-4">
          <button className="lg:hidden text-muted hover:text-ghost" onClick={() => setOpen(true)}>
            <Menu size={20} />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <ShieldCheck size={14} className="text-plasma" />
            <span className="text-xs font-mono text-muted">Admin Control Panel</span>
          </div>
        </header>

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

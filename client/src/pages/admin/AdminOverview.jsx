import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Globe, Rocket, Headphones, FileText, DollarSign, MessageSquare } from 'lucide-react';
import api from '../../services/api';

const STATUS_COLORS = {
  live: 'text-cyan bg-cyan/10 border-cyan/20',
  in_progress: 'text-plasma bg-plasma/10 border-plasma/20',
  pending: 'text-muted bg-glass border-dim/20',
  open: 'text-alert bg-alert/10 border-alert/20',
  new: 'text-plasma bg-plasma/10 border-plasma/20',
};

export default function AdminOverview() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/overview').then(r => setData(r.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-plasma/30 border-t-plasma rounded-full animate-spin" /></div>;

  const { stats, recentClients, recentTickets } = data || {};

  const STAT_CARDS = [
    { icon: Users,        label: 'Total Clients',     value: stats?.total_clients || 0,   color: 'text-cyan',   link: '/admin/clients' },
    { icon: Globe,        label: 'Live Sites',         value: stats?.live_sites || 0,      color: 'text-cyan',   link: '/admin/deployment' },
    { icon: Rocket,       label: 'In Progress',        value: stats?.sites_in_progress || 0, color: 'text-plasma', link: '/admin/deployment' },
    { icon: Headphones,   label: 'Open Tickets',       value: stats?.open_tickets || 0,    color: stats?.open_tickets > 0 ? 'text-alert' : 'text-cyan', link: '/admin/tickets' },
    { icon: FileText,     label: 'Pending Invoices',   value: stats?.pending_invoices || 0, color: stats?.pending_invoices > 0 ? 'text-alert' : 'text-cyan', link: '/admin/invoices' },
    { icon: DollarSign,   label: 'Revenue YTD',        value: `$${parseFloat(stats?.revenue_ytd || 0).toLocaleString()}`, color: 'text-cyan', link: '/admin/invoices' },
    { icon: MessageSquare, label: 'New Quotes',        value: stats?.new_quotes || 0,       color: stats?.new_quotes > 0 ? 'text-plasma' : 'text-cyan', link: '/admin/quotes' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <p className="section-label mb-1">Admin Panel</p>
        <h1 className="font-display font-bold text-2xl md:text-3xl text-ghost">
          Control Center
        </h1>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {STAT_CARDS.map((s, i) => (
          <Link key={i} to={s.link}
            className="glass-card p-4 hover:border-plasma/30 transition-all duration-200 group col-span-1">
            <s.icon size={16} className={`${s.color} mb-3`} />
            <div className={`font-display font-bold text-xl mb-1 ${s.color}`}>{s.value}</div>
            <div className="section-label text-xs leading-tight">{s.label}</div>
          </Link>
        ))}
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent clients */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-sm text-ghost">Recent Clients</h2>
            <Link to="/admin/clients" className="text-xs text-plasma hover:underline font-mono">View All →</Link>
          </div>
          <div className="space-y-3">
            {recentClients?.slice(0, 6).map(c => (
              <Link key={c.id} to={`/admin/clients/${c.id}`}
                className="flex items-center gap-3 py-2 border-b border-plasma/5 last:border-0 hover:opacity-80 transition-opacity">
                <div className="w-7 h-7 rounded-lg bg-plasma-gradient flex items-center justify-center text-white text-xs font-display font-bold flex-shrink-0">
                  {c.full_name?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-mono text-ghost truncate">{c.full_name}</p>
                  <p className="text-xs text-muted truncate">{c.company_name || c.email}</p>
                </div>
                {c.site_status && (
                  <span className={`text-xs px-2 py-0.5 rounded border font-mono ${STATUS_COLORS[c.site_status] || STATUS_COLORS.pending}`}>
                    {c.site_status}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>

        {/* Recent tickets */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-sm text-ghost">Open Tickets</h2>
            <Link to="/admin/tickets" className="text-xs text-plasma hover:underline font-mono">View All →</Link>
          </div>
          <div className="space-y-3">
            {recentTickets?.filter(t => t.status === 'open' || t.status === 'in_progress').slice(0, 6).map(tk => (
              <Link key={tk.id} to={`/admin/tickets/${tk.id}`}
                className="flex items-center gap-3 py-2 border-b border-plasma/5 last:border-0 hover:opacity-80 transition-opacity">
                <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                  tk.priority === 'urgent' ? 'bg-alert animate-pulse' :
                  tk.priority === 'high'   ? 'bg-plasma' : 'bg-cyan'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-mono text-ghost truncate">{tk.subject}</p>
                  <p className="text-xs text-muted">{tk.full_name} · {tk.priority}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded border font-mono ${STATUS_COLORS[tk.status] || STATUS_COLORS.pending}`}>
                  {tk.status}
                </span>
              </Link>
            ))}
            {!recentTickets?.filter(t => t.status === 'open' || t.status === 'in_progress').length && (
              <p className="text-muted text-xs text-center py-4">No open tickets 🎉</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

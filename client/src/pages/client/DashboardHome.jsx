import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { Globe, FileText, Headphones, AlertCircle, TrendingUp, Clock } from 'lucide-react';
import api from '../../services/api';

const STATUS_COLORS = {
  live: 'text-cyan border-cyan/40 bg-cyan/10',
  in_progress: 'text-plasma border-plasma/40 bg-plasma/10',
  pending: 'text-muted border-dim/40 bg-dim/10',
  maintenance: 'text-alert border-alert/40 bg-alert/10',
  review: 'text-ghost border-ghost/20 bg-ghost/5',
  suspended: 'text-alert border-alert/40 bg-alert/10',
};

const STAGES = ['requirements','design','development','testing','deployment','live'];

export default function DashboardHome() {
  const { user }   = useAuth();
  const { t }      = useTranslation();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/client/dashboard')
      .then(r => setData(r.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-cyan/30 border-t-cyan rounded-full animate-spin" />
    </div>
  );

  const site     = data?.site;
  const stageIdx = STAGES.indexOf(site?.deployment_stage || 'requirements');

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Greeting */}
      <div>
        <p className="section-label mb-1">{t('dashboard.welcome')}</p>
        <h1 className="font-display font-bold text-2xl md:text-3xl text-ghost">
          {user?.full_name} <span className="text-cyan">👋</span>
        </h1>
        {user?.company_name && (
          <p className="text-muted text-sm mt-1">{user.company_name}</p>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Globe,      label: 'Site Status', value: site ? t(`dashboard.status.${site.status}`) : 'No site yet', color: 'text-cyan' },
          { icon: TrendingUp, label: 'Build Stage',  value: site ? t(`dashboard.stage.${site.deployment_stage}`) : '—', color: 'text-plasma' },
          { icon: FileText,   label: 'Pending Invoices', value: data?.counts?.pending_invoices ?? 0, color: data?.counts?.pending_invoices > 0 ? 'text-alert' : 'text-cyan' },
          { icon: Headphones, label: 'Open Tickets', value: data?.counts?.open_tickets ?? 0, color: data?.counts?.open_tickets > 0 ? 'text-alert' : 'text-cyan' },
        ].map((s, i) => (
          <div key={i} className="glass-card p-5">
            <s.icon size={18} className={`${s.color} mb-3`} />
            <div className={`font-display font-bold text-xl mb-1 ${s.color}`}>{s.value}</div>
            <div className="section-label text-xs">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Website status card */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-semibold text-base text-ghost">{t('dashboard.siteStatus')}</h2>
          <Link to="/dashboard/site" className="text-xs text-cyan hover:underline font-mono">{t('dashboard.viewAll')} →</Link>
        </div>

        {site ? (
          <>
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className={`px-3 py-1 rounded-full text-xs font-mono border ${STATUS_COLORS[site.status] || STATUS_COLORS.pending}`}>
                {t(`dashboard.status.${site.status}`)}
              </span>
              {site.domain && (
                <span className="text-muted text-xs font-mono">🌐 {site.domain}</span>
              )}
              {site.plan_name && (
                <span className="text-xs font-mono text-plasma/80">📦 {site.plan_name}</span>
              )}
            </div>

            {/* Progress bar */}
            <div>
              <div className="flex justify-between mb-2">
                <span className="section-label text-xs">{t('dashboard.deploymentStage')}</span>
                <span className="text-xs font-mono text-cyan">{Math.round(((stageIdx + 1) / STAGES.length) * 100)}%</span>
              </div>
              <div className="h-2 bg-glass rounded-full overflow-hidden mb-3">
                <div className="h-full bg-neon-gradient rounded-full transition-all duration-700"
                  style={{ width: `${((stageIdx + 1) / STAGES.length) * 100}%` }} />
              </div>
              <div className="flex justify-between">
                {STAGES.map((s, i) => (
                  <div key={s} className="flex flex-col items-center gap-1">
                    <div className={`w-2.5 h-2.5 rounded-full border ${
                      i <= stageIdx ? 'bg-cyan border-cyan' : 'bg-transparent border-dim'
                    }`} />
                    <span className={`text-xs font-mono hidden md:block ${i <= stageIdx ? 'text-cyan' : 'text-dim'}`}>
                      {t(`dashboard.stage.${s}`)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {site.stage_notes && (
              <div className="mt-4 p-3 rounded-lg bg-glass/50 border border-cyan/10">
                <p className="text-xs text-muted"><span className="text-cyan font-mono">Note:</span> {site.stage_notes}</p>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-8">
            <Globe size={36} className="text-dim mx-auto mb-3" />
            <p className="text-muted text-sm">Your website setup is pending.</p>
            <p className="text-dim text-xs mt-1">Our team will reach out to get you started.</p>
          </div>
        )}
      </div>

      {/* Recent invoices & tickets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Invoices */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-sm text-ghost">{t('dashboard.invoices')}</h2>
            <Link to="/dashboard/invoices" className="text-xs text-cyan hover:underline font-mono">{t('dashboard.viewAll')}</Link>
          </div>
          {data?.invoices?.length ? (
            <div className="space-y-3">
              {data.invoices.slice(0, 3).map(inv => (
                <div key={inv.id} className="flex items-center justify-between py-2 border-b border-cyan/5 last:border-0">
                  <div>
                    <p className="text-xs font-mono text-ghost">{inv.invoice_number}</p>
                    <p className="text-xs text-muted">{new Date(inv.due_date).toLocaleDateString()}</p>
                  </div>
                  <div className="text-end">
                    <p className="text-xs font-mono text-ghost">{inv.currency} {parseFloat(inv.amount).toLocaleString()}</p>
                    <span className={`text-xs px-2 py-0.5 rounded font-mono ${
                      inv.status === 'paid' ? 'text-cyan bg-cyan/10' :
                      inv.status === 'overdue' ? 'text-alert bg-alert/10' : 'text-muted bg-glass'
                    }`}>{t(`dashboard.invoice.status.${inv.status}`)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted text-xs text-center py-6">{t('common.noData')}</p>
          )}
        </div>

        {/* Tickets */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-sm text-ghost">{t('dashboard.tickets')}</h2>
            <Link to="/dashboard/tickets" className="text-xs text-cyan hover:underline font-mono">{t('dashboard.viewAll')}</Link>
          </div>
          {data?.tickets?.length ? (
            <div className="space-y-3">
              {data.tickets.slice(0, 3).map(tk => (
                <Link key={tk.id} to={`/dashboard/tickets/${tk.id}`}
                  className="flex items-center gap-3 py-2 border-b border-cyan/5 last:border-0 hover:opacity-80 transition-opacity">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    tk.priority === 'urgent' ? 'bg-alert' :
                    tk.priority === 'high' ? 'bg-plasma' : 'bg-cyan'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-mono text-ghost truncate">{tk.subject}</p>
                    <p className="text-xs text-muted">{t(`dashboard.ticket.status.${tk.status}`)}</p>
                  </div>
                  <Clock size={12} className="text-dim flex-shrink-0" />
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-muted text-xs mb-3">{t('common.noData')}</p>
              <Link to="/dashboard/tickets/new" className="neon-btn-outline text-xs px-3 py-1.5">
                {t('dashboard.newTicket')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

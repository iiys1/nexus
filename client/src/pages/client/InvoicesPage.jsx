import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import api from '../../services/api';

const STATUS_MAP = {
  paid:      { icon: CheckCircle, color: 'text-cyan',  bg: 'bg-cyan/10 border-cyan/20' },
  pending:   { icon: Clock,       color: 'text-muted', bg: 'bg-glass border-dim/20' },
  overdue:   { icon: AlertCircle, color: 'text-alert', bg: 'bg-alert/10 border-alert/20' },
  cancelled: { icon: FileText,    color: 'text-dim',   bg: 'bg-glass border-dim/10' },
};

export default function InvoicesPage() {
  const { t }  = useTranslation();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    api.get('/client/invoices').then(r => setInvoices(r.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-cyan/30 border-t-cyan rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="section-label mb-1">Billing</p>
        <h1 className="font-display font-bold text-2xl text-ghost">{t('dashboard.invoices')}</h1>
      </div>

      {invoices.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <FileText size={40} className="text-dim mx-auto mb-3" />
          <p className="text-muted">{t('common.noData')}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {invoices.map(inv => {
            const s = STATUS_MAP[inv.status] || STATUS_MAP.pending;
            const Icon = s.icon;
            return (
              <div key={inv.id} className="glass-card p-5 hover:border-cyan/20 transition-all duration-200">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  {/* Icon + number */}
                  <div className="flex items-center gap-4 flex-1">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${s.bg}`}>
                      <Icon size={18} className={s.color} />
                    </div>
                    <div>
                      <p className="font-mono text-sm text-ghost font-medium">{inv.invoice_number}</p>
                      <p className="text-xs text-muted">{inv.plan_name || 'Service Invoice'}</p>
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="text-xs text-muted font-mono space-y-0.5">
                    <div>Period: {new Date(inv.period_start).toLocaleDateString()} – {new Date(inv.period_end).toLocaleDateString()}</div>
                    <div>Due: {new Date(inv.due_date).toLocaleDateString()}</div>
                    {inv.paid_at && <div className="text-cyan">Paid: {new Date(inv.paid_at).toLocaleDateString()}</div>}
                  </div>

                  {/* Amount + status */}
                  <div className="text-end">
                    <p className="font-display font-bold text-lg text-ghost">{inv.currency} {parseFloat(inv.amount).toLocaleString()}</p>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded text-xs font-mono border ${s.bg} ${s.color}`}>
                      {t(`dashboard.invoice.status.${inv.status}`)}
                    </span>
                  </div>
                </div>
                {inv.notes && (
                  <p className="mt-3 text-xs text-muted border-t border-cyan/10 pt-3">{inv.notes}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

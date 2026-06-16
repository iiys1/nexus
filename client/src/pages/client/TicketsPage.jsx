import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, MessageSquare, ChevronRight, Send } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const PRIORITY_COLORS = {
  low: 'text-muted bg-glass border-dim/20',
  medium: 'text-cyan bg-cyan/10 border-cyan/20',
  high: 'text-plasma bg-plasma/10 border-plasma/20',
  urgent: 'text-alert bg-alert/10 border-alert/20',
};

export function TicketsPage() {
  const { t } = useTranslation();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/client/tickets').then(r => setTickets(r.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-cyan/30 border-t-cyan rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <p className="section-label mb-1">Help Center</p>
          <h1 className="font-display font-bold text-2xl text-ghost">{t('dashboard.tickets')}</h1>
        </div>
        <Link to="/dashboard/tickets/new" className="neon-btn flex items-center gap-2 text-xs py-2.5">
          <Plus size={14} /> {t('dashboard.newTicket')}
        </Link>
      </div>

      {tickets.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <MessageSquare size={40} className="text-dim mx-auto mb-3" />
          <p className="text-muted mb-4">No tickets yet. Need help? Open one now.</p>
          <Link to="/dashboard/tickets/new" className="neon-btn inline-flex items-center gap-2 text-xs">
            <Plus size={14} /> Open a Ticket
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map(tk => (
            <Link key={tk.id} to={`/dashboard/tickets/${tk.id}`}
              className="glass-card p-5 flex items-center gap-4 hover:border-cyan/30 transition-all duration-200 group">
              <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                tk.status === 'open' ? 'bg-cyan animate-pulse' :
                tk.status === 'resolved' ? 'bg-dim' : 'bg-plasma'
              }`} />
              <div className="flex-1 min-w-0">
                <p className="font-mono text-sm text-ghost truncate">{tk.subject}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className={`text-xs px-2 py-0.5 rounded border font-mono ${PRIORITY_COLORS[tk.priority]}`}>
                    {t(`dashboard.ticket.priority.${tk.priority}`)}
                  </span>
                  <span className="text-xs text-muted">{t(`dashboard.ticket.status.${tk.status}`)}</span>
                  <span className="text-xs text-dim">{new Date(tk.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              <ChevronRight size={16} className="text-dim group-hover:text-cyan transition-colors" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function NewTicketPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [form, setForm] = useState({ subject: '', description: '', category: 'other', priority: 'medium' });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/client/tickets', form);
      toast.success('Ticket submitted successfully!');
      navigate('/dashboard/tickets');
    } catch { toast.error('Failed to submit ticket.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl space-y-6 animate-fade-in">
      <div>
        <p className="section-label mb-1">Support</p>
        <h1 className="font-display font-bold text-2xl text-ghost">Open a Ticket</h1>
      </div>
      <div className="glass-card p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="section-label text-xs mb-2 block">Subject *</label>
            <input className="input-field" required value={form.subject}
              onChange={e => set('subject', e.target.value)} placeholder="Brief description of your issue" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="section-label text-xs mb-2 block">Category</label>
              <select className="input-field" value={form.category} onChange={e => set('category', e.target.value)}>
                {['technical','billing','content','domain','other'].map(c => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="section-label text-xs mb-2 block">Priority</label>
              <select className="input-field" value={form.priority} onChange={e => set('priority', e.target.value)}>
                {['low','medium','high','urgent'].map(p => (
                  <option key={p} value={p}>{t(`dashboard.ticket.priority.${p}`)}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="section-label text-xs mb-2 block">Description *</label>
            <textarea className="input-field h-36 resize-none" required value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Describe your issue in detail..." />
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={loading}
              className="neon-btn flex items-center gap-2 disabled:opacity-60">
              <Send size={14} /> {loading ? 'Submitting...' : 'Submit Ticket'}
            </button>
            <Link to="/dashboard/tickets" className="neon-btn-outline flex items-center">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export function TicketDetailPage() {
  const { t } = useTranslation();
  const [ticket, setTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const id = window.location.pathname.split('/').pop();

  const load = () => {
    api.get(`/client/tickets/${id}`).then(r => {
      setTicket(r.data.data.ticket);
      setMessages(r.data.data.messages);
    }).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const sendReply = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    setSending(true);
    try {
      await api.post(`/client/tickets/${id}/reply`, { message: reply });
      setReply('');
      load();
    } catch { toast.error('Failed to send reply.'); }
    finally { setSending(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-cyan/30 border-t-cyan rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link to="/dashboard/tickets" className="text-muted hover:text-cyan text-xs font-mono">← Back</Link>
        <span className="text-dim">/</span>
        <span className="text-xs font-mono text-ghost truncate">{ticket?.subject}</span>
      </div>

      <div className="glass-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <h2 className="font-display font-semibold text-base text-ghost">{ticket?.subject}</h2>
          <div className="flex gap-2">
            <span className={`text-xs px-2 py-0.5 rounded border font-mono ${PRIORITY_COLORS[ticket?.priority]}`}>
              {t(`dashboard.ticket.priority.${ticket?.priority}`)}
            </span>
            <span className="text-xs px-2 py-0.5 rounded border font-mono text-muted bg-glass border-dim/20">
              {t(`dashboard.ticket.status.${ticket?.status}`)}
            </span>
          </div>
        </div>
        <p className="text-sm text-muted leading-relaxed">{ticket?.description}</p>
        <p className="text-xs text-dim font-mono mt-3">{new Date(ticket?.created_at).toLocaleString()}</p>
      </div>

      {/* Messages */}
      <div className="space-y-4">
        {messages.map(msg => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'admin' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-display font-bold flex-shrink-0 ${
              msg.role === 'admin' ? 'bg-plasma-gradient text-white' : 'bg-neon-gradient text-void'
            }`}>
              {msg.full_name?.[0]}
            </div>
            <div className={`flex-1 max-w-lg glass-card p-4 ${msg.role === 'admin' ? 'border-plasma/20' : ''}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-mono text-ghost">{msg.full_name}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded font-mono ${msg.role === 'admin' ? 'text-plasma bg-plasma/10' : 'text-cyan bg-cyan/10'}`}>
                  {msg.role}
                </span>
              </div>
              <p className="text-sm text-muted leading-relaxed">{msg.message}</p>
              <p className="text-xs text-dim font-mono mt-2">{new Date(msg.created_at).toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Reply form */}
      {ticket?.status !== 'closed' && ticket?.status !== 'resolved' && (
        <div className="glass-card p-5">
          <form onSubmit={sendReply} className="space-y-3">
            <label className="section-label text-xs">Add Reply</label>
            <textarea className="input-field h-24 resize-none" value={reply}
              onChange={e => setReply(e.target.value)} placeholder="Type your reply..." />
            <button type="submit" disabled={sending || !reply.trim()}
              className="neon-btn flex items-center gap-2 text-xs py-2.5 disabled:opacity-60">
              <Send size={13} /> {sending ? 'Sending...' : 'Send Reply'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

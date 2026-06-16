import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Send, ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const PRIORITY_COLORS = {
  low:    'text-muted bg-glass border-dim/20',
  medium: 'text-cyan bg-cyan/10 border-cyan/20',
  high:   'text-plasma bg-plasma/10 border-plasma/20',
  urgent: 'text-alert bg-alert/10 border-alert/20',
};

// ── Admin Tickets List ────────────────────────────────────────
export function AdminTickets() {
  const [tickets, setTickets]   = useState([]);
  const [statusF, setStatusF]   = useState('');
  const [priorityF, setPriorityF] = useState('');
  const [loading, setLoading]   = useState(true);

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusF)   params.append('status', statusF);
    if (priorityF) params.append('priority', priorityF);
    api.get(`/admin/tickets?${params}`).then(r => setTickets(r.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [statusF, priorityF]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="section-label mb-1">Support</p>
          <h1 className="font-display font-bold text-2xl text-ghost">Tickets</h1>
        </div>
        <div className="flex gap-3">
          <select className="input-field w-36 py-2 text-xs" value={statusF} onChange={e => setStatusF(e.target.value)}>
            <option value="">All Statuses</option>
            {['open','in_progress','waiting','resolved','closed'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="input-field w-36 py-2 text-xs" value={priorityF} onChange={e => setPriorityF(e.target.value)}>
            <option value="">All Priorities</option>
            {['urgent','high','medium','low'].map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-plasma/10">
              {['Priority','Subject','Client','Category','Status','Created',''].map(h => (
                <th key={h} className="px-4 py-3 text-start section-label text-xs">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-plasma/5">
            {loading ? (
              <tr><td colSpan={7} className="text-center py-12 text-muted text-sm">Loading...</td></tr>
            ) : tickets.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-12 text-muted text-sm">No tickets found 🎉</td></tr>
            ) : tickets.map(tk => (
              <tr key={tk.id} className="hover:bg-glass/30 transition-colors">
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded border font-mono ${PRIORITY_COLORS[tk.priority]}`}>
                    {tk.priority}
                  </span>
                </td>
                <td className="px-4 py-3 max-w-xs">
                  <p className="text-xs font-mono text-ghost truncate">{tk.subject}</p>
                  <p className="text-xs text-dim capitalize">{tk.category}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-xs text-ghost">{tk.full_name}</p>
                  <p className="text-xs text-dim">{tk.company_name || tk.email}</p>
                </td>
                <td className="px-4 py-3 text-xs text-muted font-mono capitalize">{tk.category}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded border font-mono ${
                    tk.status === 'open'        ? 'text-alert bg-alert/10 border-alert/20' :
                    tk.status === 'in_progress' ? 'text-plasma bg-plasma/10 border-plasma/20' :
                    tk.status === 'resolved'    ? 'text-cyan bg-cyan/10 border-cyan/20' :
                    'text-muted bg-glass border-dim/20'
                  }`}>{tk.status}</span>
                </td>
                <td className="px-4 py-3 text-xs text-dim font-mono">
                  {new Date(tk.created_at).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  <Link to={`/admin/tickets/${tk.id}`}
                    className="text-plasma hover:text-ghost transition-colors">
                    <ChevronRight size={16} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Admin Ticket Detail ───────────────────────────────────────
export function AdminTicketDetail() {
  const { id } = useParams();
  const [data, setData]       = useState(null);
  const [reply, setReply]     = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [newStatus, setNewStatus]   = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const load = () => {
    api.get(`/admin/tickets/${id}`).then(r => {
      setData(r.data.data);
      setNewStatus(r.data.data.ticket.status);
    }).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const sendReply = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    setSending(true);
    try {
      await api.post(`/admin/tickets/${id}/reply`, {
        message: reply,
        is_internal: isInternal,
        status: newStatus,
      });
      toast.success('Reply sent!');
      setReply('');
      load();
    } catch { toast.error('Failed to send reply.'); }
    finally { setSending(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-plasma/30 border-t-plasma rounded-full animate-spin" />
    </div>
  );

  const { ticket, messages } = data;

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-3">
        <Link to="/admin/tickets" className="text-muted hover:text-plasma text-xs font-mono">← Tickets</Link>
        <span className="text-dim">/</span>
        <span className="text-xs font-mono text-ghost truncate">{ticket.subject}</span>
      </div>

      {/* Ticket header */}
      <div className="glass-card p-6 border-plasma/15">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex-1">
            <h2 className="font-display font-semibold text-base text-ghost mb-2">{ticket.subject}</h2>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className={`text-xs px-2 py-0.5 rounded border font-mono ${PRIORITY_COLORS[ticket.priority]}`}>
                {ticket.priority}
              </span>
              <span className="text-xs px-2 py-0.5 rounded border font-mono text-muted bg-glass border-dim/20 capitalize">
                {ticket.category}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded border font-mono ${
                ticket.status === 'open'        ? 'text-alert bg-alert/10 border-alert/20' :
                ticket.status === 'in_progress' ? 'text-plasma bg-plasma/10 border-plasma/20' :
                ticket.status === 'resolved'    ? 'text-cyan bg-cyan/10 border-cyan/20' :
                'text-muted bg-glass border-dim/20'
              }`}>{ticket.status}</span>
            </div>
            <p className="text-sm text-muted leading-relaxed">{ticket.description}</p>
          </div>

          {/* Client info panel */}
          <div className="glass-card p-4 min-w-48 border-plasma/15">
            <p className="section-label text-xs mb-2">Client</p>
            <p className="text-xs font-mono text-ghost">{ticket.full_name}</p>
            <p className="text-xs text-muted">{ticket.email}</p>
            {ticket.company_name && <p className="text-xs text-dim mt-1">{ticket.company_name}</p>}
            <p className="text-xs text-dim font-mono mt-2">{new Date(ticket.created_at).toLocaleString()}</p>
            <Link to={`/admin/clients/${ticket.client_id}`}
              className="text-xs text-plasma hover:underline font-mono mt-2 block">
              View Profile →
            </Link>
          </div>
        </div>
      </div>

      {/* Message thread */}
      <div className="space-y-4">
        {messages.length === 0 && (
          <div className="glass-card p-8 text-center">
            <p className="text-muted text-sm">No messages yet. Send the first reply below.</p>
          </div>
        )}
        {messages.map(msg => (
          <div key={msg.id}
            className={`flex gap-3 ${msg.role === 'admin' ? 'flex-row-reverse' : ''} ${
              msg.is_internal ? 'opacity-70' : ''
            }`}>
            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-display font-bold flex-shrink-0 ${
              msg.role === 'admin' ? 'bg-plasma-gradient text-white' : 'bg-neon-gradient text-void'
            }`}>
              {msg.full_name?.[0]}
            </div>
            <div className={`flex-1 max-w-2xl glass-card p-4 ${
              msg.role === 'admin' ? 'border-plasma/20' : ''
            } ${msg.is_internal ? 'border-dashed border-alert/20 bg-alert/5' : ''}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-mono text-ghost">{msg.full_name}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded font-mono ${
                  msg.role === 'admin' ? 'text-plasma bg-plasma/10' : 'text-cyan bg-cyan/10'
                }`}>{msg.role}</span>
                {msg.is_internal && (
                  <span className="text-xs px-1.5 py-0.5 rounded font-mono text-alert bg-alert/10 flex items-center gap-1">
                    <ShieldCheck size={10} /> internal
                  </span>
                )}
              </div>
              <p className="text-sm text-muted leading-relaxed">{msg.message}</p>
              <p className="text-xs text-dim font-mono mt-2">{new Date(msg.created_at).toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Reply form */}
      <div className="glass-card p-6 border-plasma/15">
        <h3 className="font-display font-semibold text-sm text-ghost mb-4">Send Reply</h3>
        <form onSubmit={sendReply} className="space-y-4">
          <textarea
            className="input-field h-28 resize-none"
            value={reply}
            onChange={e => setReply(e.target.value)}
            placeholder="Type your reply to the client..."
          />
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            {/* Status change */}
            <div className="flex items-center gap-2">
              <span className="section-label text-xs">Change Status:</span>
              <select className="input-field py-1.5 text-xs w-36"
                value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                {['open','in_progress','waiting','resolved','closed'].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Internal toggle */}
            <label className="flex items-center gap-2 cursor-pointer">
              <div
                onClick={() => setIsInternal(v => !v)}
                className={`w-9 h-5 rounded-full transition-colors duration-200 relative ${
                  isInternal ? 'bg-alert/60' : 'bg-dim/40'
                }`}>
                <div className={`w-3.5 h-3.5 rounded-full bg-white absolute top-0.5 transition-all duration-200 ${
                  isInternal ? 'right-0.5' : 'left-0.5'
                }`} />
              </div>
              <span className="text-xs font-mono text-muted">Internal note</span>
            </label>

            <button type="submit" disabled={sending || !reply.trim()}
              className="ms-auto flex items-center gap-2 px-5 py-2 text-xs font-mono font-semibold
                bg-plasma-gradient text-white rounded-lg disabled:opacity-60 transition-all"
              style={{ boxShadow: '0 0 15px rgba(191,0,255,0.25)' }}>
              <Send size={13} />
              {sending ? 'Sending...' : 'Send Reply'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

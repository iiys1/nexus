import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Search, ChevronRight, Plus, Check, X, Save, Rocket, ExternalLink } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

// ── Clients List ─────────────────────────────────────────────
export function AdminClients() {
  const [clients, setClients] = useState([]);
  const [search, setSearch]   = useState('');
  const [loading, setLoading] = useState(true);

  const load = (q = '') => {
    setLoading(true);
    api.get(`/admin/clients?search=${q}`).then(r => setClients(r.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { const t = setTimeout(() => load(search), 350); return () => clearTimeout(t); }, [search]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <p className="section-label mb-1">Management</p>
          <h1 className="font-display font-bold text-2xl text-ghost">Clients</h1>
        </div>
        <div className="relative">
          <Search size={14} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input-field ps-8 py-2 w-56 text-xs" placeholder="Search clients..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-plasma/10">
              {['Client','Company','Site Status','Plan','Invoices','Tickets','Joined',''].map(h => (
                <th key={h} className="px-4 py-3 text-start section-label text-xs">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-plasma/5">
            {loading ? (
              <tr><td colSpan={8} className="text-center py-12 text-muted text-sm">Loading...</td></tr>
            ) : clients.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-12 text-muted text-sm">No clients found</td></tr>
            ) : clients.map(c => (
              <tr key={c.id} className="hover:bg-glass/30 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-plasma-gradient flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {c.full_name?.[0]}
                    </div>
                    <div>
                      <p className="text-xs font-mono text-ghost">{c.full_name}</p>
                      <p className="text-xs text-dim">{c.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-muted">{c.company_name || '—'}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded border font-mono ${
                    c.site_status === 'live' ? 'text-cyan bg-cyan/10 border-cyan/20' :
                    c.site_status === 'in_progress' ? 'text-plasma bg-plasma/10 border-plasma/20' :
                    'text-muted bg-glass border-dim/20'
                  }`}>{c.site_status || 'no site'}</span>
                </td>
                <td className="px-4 py-3 text-xs text-muted font-mono">{c.plan_name || '—'}</td>
                <td className="px-4 py-3">
                  {c.pending_invoices > 0 && <span className="text-xs text-alert font-mono">{c.pending_invoices} pending</span>}
                  {!c.pending_invoices && <span className="text-xs text-dim">—</span>}
                </td>
                <td className="px-4 py-3">
                  {c.open_tickets > 0 && <span className="text-xs text-alert font-mono">{c.open_tickets} open</span>}
                  {!c.open_tickets && <span className="text-xs text-dim">—</span>}
                </td>
                <td className="px-4 py-3 text-xs text-dim font-mono">{new Date(c.created_at).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <Link to={`/admin/clients/${c.id}`}
                    className="text-plasma hover:text-ghost transition-colors"><ChevronRight size={16} /></Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Client Detail ────────────────────────────────────────────
export function AdminClientDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const [data, setData]   = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [siteForm, setSiteForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get(`/admin/clients/${id}`),
      api.get('/admin/plans'),
    ]).then(([r1, r2]) => {
      setData(r1.data.data);
      setPlans(r2.data.data);
      setSiteForm(r1.data.data.site || {
        plan_id: '', domain: '', requested_domain: '', status: 'pending',
        deployment_stage: 'requirements', stage_notes: '', tech_stack: '',
        repo_url: '', preview_url: '', live_url: '', admin_notes: ''
      });
    }).finally(() => setLoading(false));
  }, [id]);

  const saveSite = async () => {
    setSaving(true);
    try {
      await api.post(`/admin/clients/${id}/site`, siteForm);
      toast.success('Site updated!');
    } catch { toast.error('Failed to update site.'); }
    finally { setSaving(false); }
  };

  const createInvoice = async () => {
    const amount = prompt('Invoice amount (USD)?');
    if (!amount) return;
    const due = prompt('Due date (YYYY-MM-DD)?');
    if (!due) return;
    try {
      await api.post(`/admin/clients/${id}/invoices`, {
        amount, currency: 'USD',
        due_date: due,
        period_start: new Date().toISOString().split('T')[0],
        period_end: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
        plan_id: siteForm?.plan_id || null,
      });
      toast.success('Invoice created!');
    } catch { toast.error('Failed.'); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-plasma/30 border-t-plasma rounded-full animate-spin" /></div>;

  const { client, invoices, tickets } = data;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link to="/admin/clients" className="text-muted hover:text-plasma text-xs font-mono">← Clients</Link>
        <span className="text-dim">/</span>
        <span className="text-xs font-mono text-ghost">{client.full_name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Client info */}
        <div className="glass-card p-6 border-plasma/15">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-plasma-gradient flex items-center justify-center text-white font-display font-bold text-lg">
              {client.full_name?.[0]}
            </div>
            <div>
              <h2 className="font-display font-semibold text-ghost">{client.full_name}</h2>
              <p className="text-xs text-muted">{client.email}</p>
            </div>
          </div>
          {[
            ['Company', client.company_name],
            ['Phone', client.phone],
            ['Country', client.country],
            ['Joined', new Date(client.created_at).toLocaleDateString()],
            ['Verified', client.is_verified ? '✅ Yes' : '❌ No'],
          ].map(([k, v]) => v && (
            <div key={k} className="flex justify-between py-1.5 border-b border-plasma/5 last:border-0">
              <span className="text-xs text-dim font-mono">{k}</span>
              <span className="text-xs text-ghost">{v}</span>
            </div>
          ))}
          <button onClick={createInvoice}
            className="mt-4 w-full flex items-center justify-center gap-2 py-2 text-xs font-mono
              border border-plasma/30 text-plasma rounded-lg hover:bg-plasma/10 transition-all">
            <Plus size={12} /> Create Invoice
          </button>
        </div>

        {/* Site management */}
        {siteForm && (
          <div className="lg:col-span-2 glass-card p-6 border-plasma/15">
            <h3 className="font-display font-semibold text-sm text-ghost mb-4">Website Management</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Requested Domain', key: 'requested_domain', placeholder: 'clientbrand.com' },
                { label: 'Assigned Domain',  key: 'domain',           placeholder: 'clientbrand.com' },
                { label: 'Tech Stack',       key: 'tech_stack',       placeholder: 'React, Node.js' },
                { label: 'Repo URL',         key: 'repo_url',         placeholder: 'https://github.com/...' },
                { label: 'Preview URL',      key: 'preview_url',      placeholder: 'https://preview.vercel.app' },
                { label: 'Live URL',         key: 'live_url',         placeholder: 'https://clientbrand.com' },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label className="section-label text-xs mb-1 block">{label}</label>
                  <input className="input-field text-xs py-2" placeholder={placeholder}
                    value={siteForm[key] || ''} onChange={e => setSiteForm(f => ({ ...f, [key]: e.target.value }))} />
                </div>
              ))}
              <div>
                <label className="section-label text-xs mb-1 block">Plan</label>
                <select className="input-field text-xs py-2" value={siteForm.plan_id || ''}
                  onChange={e => setSiteForm(f => ({ ...f, plan_id: e.target.value }))}>
                  <option value="">No plan</option>
                  {plans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="section-label text-xs mb-1 block">Status</label>
                <select className="input-field text-xs py-2" value={siteForm.status}
                  onChange={e => setSiteForm(f => ({ ...f, status: e.target.value }))}>
                  {['pending','in_progress','review','live','maintenance','suspended'].map(s =>
                    <option key={s} value={s}>{s}</option>
                  )}
                </select>
              </div>
              <div>
                <label className="section-label text-xs mb-1 block">Deployment Stage</label>
                <select className="input-field text-xs py-2" value={siteForm.deployment_stage}
                  onChange={e => setSiteForm(f => ({ ...f, deployment_stage: e.target.value }))}>
                  {['requirements','design','development','testing','deployment','live'].map(s =>
                    <option key={s} value={s}>{s}</option>
                  )}
                </select>
              </div>
            </div>
            <div className="mt-3">
              <label className="section-label text-xs mb-1 block">Stage Notes (visible to client)</label>
              <textarea className="input-field text-xs py-2 resize-none h-16" value={siteForm.stage_notes || ''}
                onChange={e => setSiteForm(f => ({ ...f, stage_notes: e.target.value }))} />
            </div>
            <div className="mt-3">
              <label className="section-label text-xs mb-1 block">Admin Notes (internal only)</label>
              <textarea className="input-field text-xs py-2 resize-none h-16" value={siteForm.admin_notes || ''}
                onChange={e => setSiteForm(f => ({ ...f, admin_notes: e.target.value }))} />
            </div>
            <button onClick={saveSite} disabled={saving}
              className="mt-4 flex items-center gap-2 px-5 py-2 text-xs font-mono font-semibold
                bg-plasma-gradient text-white rounded-lg disabled:opacity-60 transition-all"
              style={{ boxShadow: '0 0 15px rgba(191,0,255,0.25)' }}>
              <Save size={13} /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </div>

      {/* Invoices & tickets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-5">
          <h3 className="font-display font-semibold text-sm text-ghost mb-3">Invoices</h3>
          {invoices.length === 0 ? <p className="text-dim text-xs">No invoices</p> : invoices.map(inv => (
            <div key={inv.id} className="flex items-center justify-between py-2 border-b border-plasma/5 last:border-0">
              <div>
                <p className="text-xs font-mono text-ghost">{inv.invoice_number}</p>
                <p className="text-xs text-muted">{new Date(inv.due_date).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-ghost">${parseFloat(inv.amount).toLocaleString()}</span>
                <button onClick={async () => {
                  const newStatus = inv.status === 'paid' ? 'pending' : 'paid';
                  await api.patch(`/admin/invoices/${inv.id}/status`, { status: newStatus });
                  toast.success('Updated!');
                  window.location.reload();
                }} className={`text-xs px-2 py-0.5 rounded border font-mono ${
                  inv.status === 'paid' ? 'text-cyan bg-cyan/10 border-cyan/20' : 'text-alert bg-alert/10 border-alert/20'
                }`}>{inv.status}</button>
              </div>
            </div>
          ))}
        </div>
        <div className="glass-card p-5">
          <h3 className="font-display font-semibold text-sm text-ghost mb-3">Support Tickets</h3>
          {tickets.length === 0 ? <p className="text-dim text-xs">No tickets</p> : tickets.map(tk => (
            <Link key={tk.id} to={`/admin/tickets/${tk.id}`}
              className="flex items-center gap-3 py-2 border-b border-plasma/5 last:border-0 hover:opacity-80 transition-opacity">
              <div className={`w-2 h-2 rounded-full ${tk.status === 'open' ? 'bg-alert' : 'bg-dim'}`} />
              <p className="text-xs font-mono text-ghost flex-1 truncate">{tk.subject}</p>
              <span className="text-xs text-dim">{tk.status}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Invoices List ─────────────────────────────────────────────
export function AdminInvoices() {
  const [invoices, setInvoices] = useState([]);
  const [filter, setFilter]     = useState('');
  const [loading, setLoading]   = useState(true);

  const load = () => {
    setLoading(true);
    api.get(`/admin/invoices${filter ? `?status=${filter}` : ''}`).then(r => setInvoices(r.data.data)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [filter]);

  const togglePaid = async (inv) => {
    const newStatus = inv.status === 'paid' ? 'pending' : 'paid';
    await api.patch(`/admin/invoices/${inv.id}/status`, { status: newStatus });
    toast.success('Invoice updated!');
    load();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div><p className="section-label mb-1">Billing</p><h1 className="font-display font-bold text-2xl text-ghost">Invoices</h1></div>
        <select className="input-field w-40 py-2 text-xs" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {['pending','paid','overdue','cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div className="glass-card overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-plasma/10">
            {['Invoice','Client','Amount','Status','Due Date',''].map(h => (
              <th key={h} className="px-4 py-3 text-start section-label text-xs">{h}</th>
            ))}
          </tr></thead>
          <tbody className="divide-y divide-plasma/5">
            {loading ? <tr><td colSpan={6} className="text-center py-12 text-muted text-sm">Loading...</td></tr>
            : invoices.map(inv => (
              <tr key={inv.id} className="hover:bg-glass/30 transition-colors">
                <td className="px-4 py-3 text-xs font-mono text-ghost">{inv.invoice_number}</td>
                <td className="px-4 py-3">
                  <p className="text-xs text-ghost">{inv.full_name}</p>
                  <p className="text-xs text-dim">{inv.company_name}</p>
                </td>
                <td className="px-4 py-3 text-xs font-mono text-ghost">{inv.currency} {parseFloat(inv.amount).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded border font-mono ${
                    inv.status === 'paid' ? 'text-cyan bg-cyan/10 border-cyan/20' :
                    inv.status === 'overdue' ? 'text-alert bg-alert/10 border-alert/20' :
                    'text-muted bg-glass border-dim/20'
                  }`}>{inv.status}</span>
                </td>
                <td className="px-4 py-3 text-xs text-muted font-mono">{new Date(inv.due_date).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <button onClick={() => togglePaid(inv)}
                    className={`text-xs px-2 py-1 rounded font-mono border transition-all ${
                      inv.status === 'paid'
                        ? 'border-dim/30 text-dim hover:text-alert hover:border-alert/30'
                        : 'border-cyan/30 text-cyan hover:bg-cyan/10'
                    }`}>
                    {inv.status === 'paid' ? 'Mark Unpaid' : 'Mark Paid'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Deployment Tracker ────────────────────────────────────────
export function AdminDeployment() {
  const [sites, setSites]   = useState([]);
  const [loading, setLoading] = useState(true);
  const STAGES = ['requirements','design','development','testing','deployment','live'];

  useEffect(() => {
    api.get('/admin/deployment').then(r => setSites(r.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-plasma/30 border-t-plasma rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div><p className="section-label mb-1">Tracking</p><h1 className="font-display font-bold text-2xl text-ghost">Deployment Tracker</h1></div>
      <div className="space-y-4">
        {sites.length === 0 ? (
          <div className="glass-card p-12 text-center"><Rocket size={40} className="text-dim mx-auto mb-3" /><p className="text-muted">No sites yet</p></div>
        ) : sites.map(site => {
          const stageIdx = STAGES.indexOf(site.deployment_stage);
          const pct = Math.round(((stageIdx + 1) / STAGES.length) * 100);
          return (
            <div key={site.id} className="glass-card p-5 hover:border-plasma/25 transition-all duration-200">
              <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Link to={`/admin/clients/${site.client_id}`}
                      className="font-mono text-sm text-ghost hover:text-plasma transition-colors">
                      {site.full_name}
                    </Link>
                    {site.company_name && <span className="text-xs text-muted">· {site.company_name}</span>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {site.domain && <span className="text-xs font-mono text-cyan">{site.domain}</span>}
                    <span className={`text-xs px-2 py-0.5 rounded border font-mono ${
                      site.status === 'live' ? 'text-cyan bg-cyan/10 border-cyan/20' :
                      site.status === 'in_progress' ? 'text-plasma bg-plasma/10 border-plasma/20' :
                      'text-muted bg-glass border-dim/20'
                    }`}>{site.status}</span>
                    {site.plan_name && <span className="text-xs text-dim font-mono">{site.plan_name}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {site.live_url && (
                    <a href={site.live_url} target="_blank" rel="noreferrer"
                      className="text-xs text-cyan hover:underline flex items-center gap-1 font-mono">
                      <ExternalLink size={12} /> Live
                    </a>
                  )}
                  {site.preview_url && (
                    <a href={site.preview_url} target="_blank" rel="noreferrer"
                      className="text-xs text-muted hover:text-ghost flex items-center gap-1 font-mono">
                      <ExternalLink size={12} /> Preview
                    </a>
                  )}
                  <span className="text-xs font-mono font-bold" style={{ color: `hsl(${pct * 1.2}, 80%, 60%)` }}>{pct}%</span>
                </div>
              </div>
              {/* Stage bar */}
              <div className="h-1.5 bg-glass rounded-full overflow-hidden mb-2">
                <div className="h-full bg-neon-gradient rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex justify-between">
                {STAGES.map((s, i) => (
                  <span key={s} className={`text-xs font-mono ${i <= stageIdx ? 'text-cyan' : 'text-dim'}`}>
                    {s.slice(0,3)}
                  </span>
                ))}
              </div>
              {site.stage_notes && (
                <p className="text-xs text-muted mt-2 border-t border-plasma/10 pt-2">{site.stage_notes}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Quotes List ────────────────────────────────────────────────
export function AdminQuotes() {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => { api.get('/admin/quotes').then(r => setQuotes(r.data.data)).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const update = async (id, status, admin_notes) => {
    await api.patch(`/admin/quotes/${id}`, { status, admin_notes });
    toast.success('Quote updated!');
    load();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div><p className="section-label mb-1">Sales</p><h1 className="font-display font-bold text-2xl text-ghost">Quote Requests</h1></div>
      <div className="space-y-4">
        {loading ? (
          <div className="flex items-center justify-center h-32"><div className="w-8 h-8 border-2 border-plasma/30 border-t-plasma rounded-full animate-spin" /></div>
        ) : quotes.map(q => (
          <div key={q.id} className={`glass-card p-5 ${q.status === 'new' ? 'border-plasma/30' : ''}`}>
            <div className="flex flex-col md:flex-row md:items-start gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-mono text-sm text-ghost">{q.full_name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded border font-mono ${
                    q.status === 'new' ? 'text-plasma bg-plasma/10 border-plasma/20' :
                    q.status === 'converted' ? 'text-cyan bg-cyan/10 border-cyan/20' :
                    'text-muted bg-glass border-dim/20'
                  }`}>{q.status}</span>
                </div>
                <p className="text-xs text-muted">{q.email} {q.phone && `· ${q.phone}`} {q.company && `· ${q.company}`}</p>
                {q.business_type && <p className="text-xs text-dim mt-1 font-mono">{q.business_type}</p>}
                <p className="text-sm text-muted mt-3 leading-relaxed">{q.message}</p>
                <p className="text-xs text-dim font-mono mt-2">{new Date(q.created_at).toLocaleString()}</p>
              </div>
              <div className="flex flex-col gap-2">
                {['new','contacted','converted','rejected'].map(s => (
                  <button key={s} onClick={() => update(q.id, s, q.admin_notes)}
                    className={`text-xs px-3 py-1.5 rounded border font-mono transition-all ${
                      q.status === s
                        ? 'bg-plasma/20 border-plasma/40 text-plasma'
                        : 'border-dim/20 text-dim hover:text-ghost hover:border-dim/40'
                    }`}>{s}</button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

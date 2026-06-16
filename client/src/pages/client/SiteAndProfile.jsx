import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, ExternalLink, Code, GitBranch } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const STAGES = ['requirements','design','development','testing','deployment','live'];

export function SitePage() {
  const { t }  = useTranslation();
  const [site, setSite]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/client/site').then(r => setSite(r.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-cyan/30 border-t-cyan rounded-full animate-spin" /></div>;

  const stageIdx = STAGES.indexOf(site?.deployment_stage || 'requirements');

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="section-label mb-1">My Website</p>
        <h1 className="font-display font-bold text-2xl text-ghost">{t('dashboard.siteStatus')}</h1>
      </div>

      {!site ? (
        <div className="glass-card p-12 text-center">
          <Globe size={48} className="text-dim mx-auto mb-4" />
          <h2 className="font-display font-semibold text-lg text-ghost mb-2">Website Not Set Up Yet</h2>
          <p className="text-muted text-sm">Our team will get in touch to begin your website setup.</p>
        </div>
      ) : (
        <>
          {/* Status banner */}
          <div className={`glass-card p-5 flex items-center gap-4 ${
            site.status === 'live' ? 'border-cyan/30' : 'border-plasma/20'
          }`}>
            <div className={`w-3 h-3 rounded-full ${
              site.status === 'live' ? 'bg-cyan animate-pulse' :
              site.status === 'in_progress' ? 'bg-plasma animate-pulse' : 'bg-dim'
            }`} />
            <div>
              <p className="font-display font-semibold text-sm text-ghost">
                Status: <span className={site.status === 'live' ? 'text-cyan' : 'text-plasma'}>
                  {t(`dashboard.status.${site.status}`)}
                </span>
              </p>
              {site.domain && <p className="text-xs text-muted font-mono mt-0.5">🌐 {site.domain}</p>}
            </div>
            {site.live_url && (
              <a href={site.live_url} target="_blank" rel="noreferrer"
                className="ms-auto neon-btn-outline text-xs py-2 flex items-center gap-1.5">
                <ExternalLink size={12} /> Visit Site
              </a>
            )}
          </div>

          {/* Deployment timeline */}
          <div className="glass-card p-6">
            <h2 className="font-display font-semibold text-sm text-ghost mb-6">{t('dashboard.deploymentStage')}</h2>
            <div className="relative">
              <div className="h-2 bg-glass rounded-full overflow-hidden mb-8">
                <div className="h-full bg-neon-gradient rounded-full transition-all duration-1000"
                  style={{ width: `${((stageIdx + 1) / STAGES.length) * 100}%` }} />
              </div>
              <div className="grid grid-cols-6 gap-2">
                {STAGES.map((s, i) => (
                  <div key={s} className="flex flex-col items-center gap-2">
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-display font-bold ${
                      i < stageIdx ? 'border-cyan bg-cyan/20 text-cyan' :
                      i === stageIdx ? 'border-cyan bg-cyan text-void' :
                      'border-dim bg-transparent text-dim'
                    }`}>{i + 1}</div>
                    <span className={`text-xs font-mono text-center leading-tight ${
                      i <= stageIdx ? 'text-cyan' : 'text-dim'
                    }`}>{t(`dashboard.stage.${s}`)}</span>
                  </div>
                ))}
              </div>
            </div>
            {site.stage_notes && (
              <div className="mt-6 p-4 rounded-xl bg-glass/50 border border-cyan/10">
                <p className="section-label text-xs mb-1">Latest Update</p>
                <p className="text-sm text-muted">{site.stage_notes}</p>
              </div>
            )}
          </div>

          {/* Technical details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { icon: Globe,      label: 'Domain',       value: site.domain || site.requested_domain || 'Pending assignment' },
              { icon: Code,       label: 'Tech Stack',   value: site.tech_stack || 'Not specified' },
              { icon: GitBranch,  label: 'Plan',         value: site.plan_name || 'Pending assignment' },
              { icon: ExternalLink, label: 'Preview URL', value: site.preview_url || 'Not available yet' },
            ].map((item, i) => (
              <div key={i} className="glass-card p-4 flex items-start gap-3">
                <item.icon size={16} className="text-cyan mt-0.5 flex-shrink-0" />
                <div>
                  <p className="section-label text-xs mb-1">{item.label}</p>
                  <p className="text-sm text-ghost font-mono">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    company_name: user?.company_name || '',
    phone: user?.phone || '',
    country: user?.country || '',
    language: user?.language || 'en',
  });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/client/profile', form);
      setUser(u => ({ ...u, ...form }));
      localStorage.setItem('wc_user', JSON.stringify({ ...user, ...form }));
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-lg space-y-6 animate-fade-in">
      <div>
        <p className="section-label mb-1">Account</p>
        <h1 className="font-display font-bold text-2xl text-ghost">Profile Settings</h1>
      </div>

      <div className="glass-card p-6">
        {/* Avatar */}
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-cyan/10">
          <div className="w-16 h-16 rounded-2xl bg-neon-gradient flex items-center justify-center text-void font-display font-bold text-2xl">
            {user?.full_name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-display font-semibold text-ghost">{user?.full_name}</p>
            <p className="text-muted text-sm">{user?.email}</p>
            <span className="text-xs px-2 py-0.5 mt-1 inline-block rounded font-mono text-cyan bg-cyan/10 border border-cyan/20">Client</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="section-label text-xs mb-2 block">Full Name</label>
            <input className="input-field" value={form.full_name} onChange={e => set('full_name', e.target.value)} />
          </div>
          <div>
            <label className="section-label text-xs mb-2 block">Company Name</label>
            <input className="input-field" value={form.company_name} onChange={e => set('company_name', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="section-label text-xs mb-2 block">Phone</label>
              <input className="input-field" value={form.phone} onChange={e => set('phone', e.target.value)} />
            </div>
            <div>
              <label className="section-label text-xs mb-2 block">Country</label>
              <input className="input-field" value={form.country} onChange={e => set('country', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="section-label text-xs mb-2 block">Language</label>
            <select className="input-field" value={form.language} onChange={e => set('language', e.target.value)}>
              <option value="en">English</option>
              <option value="ar">العربية</option>
            </select>
          </div>
          <button type="submit" disabled={loading}
            className="neon-btn flex items-center gap-2 disabled:opacity-60">
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}

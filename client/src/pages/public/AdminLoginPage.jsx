import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminLoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]     = useState({ email: '', password: '' });
  const [show, setShow]     = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      if (user.role !== 'admin') {
        toast.error('Access denied. Admin accounts only.');
        return;
      }
      toast.success('Welcome back, Admin.');
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-void grid-bg flex items-center justify-center px-4">
      {/* Red/plasma glow for admin */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 50% 40% at 50% 50%, rgba(191,0,255,0.07) 0%, transparent 70%)' }} />

      {/* Scanline effect */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-[0.03]"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,1) 2px, rgba(255,255,255,1) 4px)',
        }} />

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="font-display font-bold text-3xl tracking-wider">
            <span className="text-cyan">Web</span><span className="text-ghost">Craft</span><span className="text-plasma">.</span>
          </Link>
        </div>

        <div className="glass-card p-8 border-plasma/20">
          {/* Admin badge */}
          <div className="flex items-center gap-3 mb-6 pb-6 border-b border-plasma/20">
            <div className="w-10 h-10 rounded-xl bg-plasma/10 border border-plasma/30 flex items-center justify-center">
              <ShieldCheck size={20} className="text-plasma" />
            </div>
            <div>
              <h1 className="font-display font-bold text-base text-ghost">{t('auth.adminLogin')}</h1>
              <p className="text-xs text-muted font-mono">{t('auth.adminSubtitle')}</p>
            </div>
          </div>

          {/* Warning */}
          <div className="mb-5 p-3 rounded-lg border border-plasma/20 bg-plasma/5">
            <p className="text-xs text-muted font-mono">
              ⚠ This portal is restricted to authorized nexus administrators only. Unauthorized access attempts are logged.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="section-label text-xs mb-2 block">{t('auth.email')}</label>
              <input className="input-field border-plasma/30 focus:border-plasma/70 focus:ring-plasma/30"
                type="email" required autoComplete="email"
                value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="admin@nexus.com" />
            </div>
            <div>
              <label className="section-label text-xs mb-2 block">{t('auth.password')}</label>
              <div className="relative">
                <input className="input-field pr-10 border-plasma/30 focus:border-plasma/70 focus:ring-plasma/30"
                  type={show ? 'text' : 'password'} required
                  value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••" />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute inset-y-0 end-3 text-muted hover:text-plasma transition-colors">
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-lg
                font-display font-semibold text-sm tracking-widest uppercase
                bg-plasma-gradient text-white transition-all duration-300 disabled:opacity-60"
              style={{ boxShadow: '0 0 20px rgba(191,0,255,0.3)' }}>
              <ShieldCheck size={16} />
              {loading ? 'Authenticating...' : 'Access Admin Panel'}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-dim mt-6 font-mono">
          <Link to="/login" className="text-muted hover:text-cyan transition-colors">
            ← Client portal
          </Link>
        </p>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate   = useNavigate();
  const [form, setForm]   = useState({ email: '', password: '' });
  const [show, setShow]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [unverified, setUnverified] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setUnverified(false);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.full_name}!`);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === 'EMAIL_NOT_VERIFIED') setUnverified(true);
      else toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-void grid-bg flex items-center justify-center px-4">
      {/* Glow */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(0,245,255,0.05) 0%, transparent 70%)' }} />

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="font-display font-bold text-3xl tracking-wider">
            <span className="text-cyan">Web</span><span className="text-ghost">Craft</span><span className="text-plasma">.</span>
          </Link>
          <p className="text-muted text-sm mt-2 font-mono">{t('auth.loginSubtitle')}</p>
        </div>

        <div className="glass-card p-8">
          <h1 className="font-display font-bold text-xl text-ghost mb-6">{t('auth.login')}</h1>

          {unverified && (
            <div className="mb-5 p-4 rounded-xl border border-alert/30 bg-alert/5 text-xs text-muted">
              Your email isn't verified yet.{' '}
              <Link to="/resend-verification" className="text-cyan hover:underline">Resend link</Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="section-label text-xs mb-2 block">{t('auth.email')}</label>
              <input className="input-field" type="email" required autoComplete="email"
                value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@company.com" />
            </div>
            <div>
              <label className="section-label text-xs mb-2 block">{t('auth.password')}</label>
              <div className="relative">
                <input className="input-field pr-10" type={show ? 'text' : 'password'} required
                  value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••" />
                <button type="button" className="absolute inset-y-0 end-3 text-muted hover:text-cyan transition-colors"
                  onClick={() => setShow(!show)}>
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className="flex justify-end mt-1">
                <Link to="/forgot-password" className="text-xs text-muted hover:text-cyan transition-colors">
                  {t('auth.forgotPassword')}
                </Link>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="neon-btn w-full flex items-center justify-center gap-2 py-3.5 disabled:opacity-60">
              <LogIn size={16} />
              {loading ? t('common.loading') : t('auth.signIn')}
            </button>
          </form>

          <p className="text-center text-xs text-muted mt-6">
            {t('auth.noAccount')}{' '}
            <Link to="/register" className="text-cyan hover:underline">{t('auth.signUp')}</Link>
          </p>
        </div>

        <p className="text-center text-xs text-dim mt-6 font-mono">
          Admin?{' '}
          <Link to="/admin/login" className="text-plasma/60 hover:text-plasma transition-colors">
            Admin portal →
          </Link>
        </p>
      </div>
    </div>
  );
}

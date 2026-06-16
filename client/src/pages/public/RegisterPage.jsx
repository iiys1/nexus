import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, UserPlus, CheckCircle } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name:'', email:'', password:'', confirm:'',
    company_name:'', phone:'', country:'', language: i18n.language
  });
  const [show, setShow]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone]       = useState(false);
  const [errors, setErrors]   = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.full_name.trim()) e.full_name = 'Name is required';
    if (!form.email)            e.email     = 'Email is required';
    if (form.password.length < 8) e.password = 'Min 8 characters';
    if (!/[A-Z]/.test(form.password)) e.password = 'Must include uppercase letter';
    if (!/\d/.test(form.password))    e.password = 'Must include a number';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await api.post('/auth/register', {
        full_name: form.full_name, email: form.email,
        password: form.password, company_name: form.company_name,
        phone: form.phone, country: form.country, language: form.language
      });
      setDone(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  if (done) return (
    <div className="min-h-screen bg-void flex items-center justify-center px-4">
      <div className="glass-card p-10 max-w-md w-full text-center">
        <CheckCircle size={56} className="text-cyan mx-auto mb-4" />
        <h2 className="font-display font-bold text-xl text-ghost mb-2">{t('auth.verifyEmail')}</h2>
        <p className="text-muted text-sm mb-6">{t('auth.verifySubtitle')}</p>
        <Link to="/login" className="neon-btn inline-block text-sm">{t('auth.signIn')}</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-void grid-bg flex items-center justify-center px-4 py-12">
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 30%, rgba(191,0,255,0.05) 0%, transparent 70%)' }} />

      <div className="w-full max-w-lg relative z-10">
        <div className="text-center mb-8">
          <Link to="/" className="font-display font-bold text-3xl tracking-wider">
            <span className="text-cyan">Web</span><span className="text-ghost">Craft</span><span className="text-plasma">.</span>
          </Link>
          <p className="text-muted text-sm mt-2 font-mono">{t('auth.registerSubtitle')}</p>
        </div>

        <div className="glass-card p-8">
          <h1 className="font-display font-bold text-xl text-ghost mb-6">{t('auth.register')}</h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="section-label text-xs mb-2 block">{t('auth.fullName')} *</label>
                <input className={`input-field ${errors.full_name ? 'border-alert/60' : ''}`}
                  value={form.full_name} onChange={e => set('full_name', e.target.value)} placeholder="John Doe" />
                {errors.full_name && <p className="text-alert text-xs mt-1">{errors.full_name}</p>}
              </div>
              <div>
                <label className="section-label text-xs mb-2 block">{t('auth.company')}</label>
                <input className="input-field" value={form.company_name}
                  onChange={e => set('company_name', e.target.value)} placeholder="Acme Corp" />
              </div>
            </div>

            <div>
              <label className="section-label text-xs mb-2 block">{t('auth.email')} *</label>
              <input className={`input-field ${errors.email ? 'border-alert/60' : ''}`}
                type="email" value={form.email} onChange={e => set('email', e.target.value)}
                placeholder="you@company.com" />
              {errors.email && <p className="text-alert text-xs mt-1">{errors.email}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="section-label text-xs mb-2 block">{t('auth.phone')}</label>
                <input className="input-field" value={form.phone}
                  onChange={e => set('phone', e.target.value)} placeholder="+20 10 0000 0000" />
              </div>
              <div>
                <label className="section-label text-xs mb-2 block">{t('auth.country')}</label>
                <input className="input-field" value={form.country}
                  onChange={e => set('country', e.target.value)} placeholder="Egypt" />
              </div>
            </div>

            <div>
              <label className="section-label text-xs mb-2 block">{t('auth.password')} *</label>
              <div className="relative">
                <input className={`input-field pr-10 ${errors.password ? 'border-alert/60' : ''}`}
                  type={show ? 'text' : 'password'} value={form.password}
                  onChange={e => set('password', e.target.value)} placeholder="Min 8 chars, uppercase + number" />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute inset-y-0 end-3 text-muted hover:text-cyan transition-colors">
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-alert text-xs mt-1">{errors.password}</p>}
            </div>

            <div>
              <label className="section-label text-xs mb-2 block">{t('auth.confirmPassword')} *</label>
              <input className={`input-field ${errors.confirm ? 'border-alert/60' : ''}`}
                type={show ? 'text' : 'password'} value={form.confirm}
                onChange={e => set('confirm', e.target.value)} placeholder="Repeat password" />
              {errors.confirm && <p className="text-alert text-xs mt-1">{errors.confirm}</p>}
            </div>

            <button type="submit" disabled={loading}
              className="neon-btn w-full flex items-center justify-center gap-2 py-3.5 mt-2 disabled:opacity-60">
              <UserPlus size={16} />
              {loading ? t('common.loading') : t('auth.register')}
            </button>
          </form>

          <p className="text-center text-xs text-muted mt-6">
            {t('auth.hasAccount')}{' '}
            <Link to="/login" className="text-cyan hover:underline">{t('auth.signIn')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

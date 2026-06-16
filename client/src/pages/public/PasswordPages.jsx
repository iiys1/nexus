import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Send, Eye, EyeOff, CheckCircle } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export function ForgotPasswordPage() {
  const [email, setEmail]   = useState('');
  const [sent, setSent]     = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch { toast.error('Something went wrong. Try again.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-void flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="font-display font-bold text-3xl">
            <span className="text-cyan">Web</span><span className="text-ghost">Craft</span><span className="text-plasma">.</span>
          </Link>
        </div>
        <div className="glass-card p-8">
          {sent ? (
            <div className="text-center py-6">
              <CheckCircle size={48} className="text-cyan mx-auto mb-4" />
              <h2 className="font-display font-bold text-lg text-ghost mb-2">Check Your Email</h2>
              <p className="text-muted text-sm">If that email exists, a reset link has been sent.</p>
              <Link to="/login" className="neon-btn-outline inline-block mt-6 text-xs px-4 py-2">Back to Login</Link>
            </div>
          ) : (
            <>
              <h1 className="font-display font-bold text-xl text-ghost mb-2">Reset Password</h1>
              <p className="text-muted text-sm mb-6">Enter your email and we'll send a reset link.</p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input className="input-field" type="email" required value={email}
                  onChange={e => setEmail(e.target.value)} placeholder="you@company.com" />
                <button type="submit" disabled={loading}
                  className="neon-btn w-full flex items-center justify-center gap-2 py-3.5 disabled:opacity-60">
                  <Send size={16} /> {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
              <p className="text-center text-xs text-muted mt-4">
                <Link to="/login" className="text-cyan hover:underline">← Back to login</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [form, setForm]     = useState({ password: '', confirm: '' });
  const [show, setShow]     = useState(false);
  const [done, setDone]     = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token: params.get('token'), password: form.password });
      setDone(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-void flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="font-display font-bold text-3xl">
            <span className="text-cyan">Web</span><span className="text-ghost">Craft</span><span className="text-plasma">.</span>
          </Link>
        </div>
        <div className="glass-card p-8">
          {done ? (
            <div className="text-center py-6">
              <CheckCircle size={48} className="text-cyan mx-auto mb-4" />
              <h2 className="font-display font-bold text-lg text-ghost mb-2">Password Reset!</h2>
              <p className="text-muted text-sm mb-6">You can now log in with your new password.</p>
              <Link to="/login" className="neon-btn inline-block text-sm">Go to Login</Link>
            </div>
          ) : (
            <>
              <h1 className="font-display font-bold text-xl text-ghost mb-6">New Password</h1>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="relative">
                  <input className="input-field pr-10" type={show ? 'text' : 'password'} required
                    value={form.password} placeholder="New password (min 8 chars)"
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
                  <button type="button" onClick={() => setShow(!show)}
                    className="absolute inset-y-0 end-3 text-muted hover:text-cyan">
                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <input className="input-field" type={show ? 'text' : 'password'} required
                  value={form.confirm} placeholder="Confirm new password"
                  onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))} />
                <button type="submit" disabled={loading}
                  className="neon-btn w-full flex items-center justify-center gap-2 py-3.5 disabled:opacity-60">
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

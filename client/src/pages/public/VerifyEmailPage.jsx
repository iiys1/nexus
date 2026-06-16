import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import api from '../../services/api';

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const [state, setState] = useState('loading'); // loading | success | error

  useEffect(() => {
    const token = params.get('token');
    if (!token) { setState('error'); return; }
    api.get(`/auth/verify-email?token=${token}`)
      .then(() => setState('success'))
      .catch(() => setState('error'));
  }, []);

  return (
    <div className="min-h-screen bg-void flex items-center justify-center px-4">
      <div className="glass-card p-10 max-w-md w-full text-center">
        {state === 'loading' && (
          <>
            <Loader size={48} className="text-cyan mx-auto mb-4 animate-spin" />
            <h2 className="font-display font-bold text-xl text-ghost">Verifying your email...</h2>
          </>
        )}
        {state === 'success' && (
          <>
            <CheckCircle size={56} className="text-cyan mx-auto mb-4" />
            <h2 className="font-display font-bold text-xl text-ghost mb-2">Email Verified!</h2>
            <p className="text-muted text-sm mb-6">Your account is now active. Welcome to nexus.</p>
            <Link to="/login" className="neon-btn inline-block">Go to Dashboard →</Link>
          </>
        )}
        {state === 'error' && (
          <>
            <XCircle size={56} className="text-alert mx-auto mb-4" />
            <h2 className="font-display font-bold text-xl text-ghost mb-2">Link Invalid or Expired</h2>
            <p className="text-muted text-sm mb-6">This verification link has expired or already been used.</p>
            <Link to="/login" className="neon-btn-outline inline-block">Back to Login</Link>
          </>
        )}
      </div>
    </div>
  );
}

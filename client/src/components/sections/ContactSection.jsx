import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useInView } from 'react-intersection-observer';
import { Send, CheckCircle } from 'lucide-react';
import api from '../../services/api';

export default function ContactSection() {
  const { t } = useTranslation();
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });
  const [form, setForm] = useState({ full_name:'', email:'', company:'', phone:'', business_type:'', message:'' });
  const [state, setState] = useState('idle'); // idle | loading | success | error

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setState('loading');
    try {
      await api.post('/public/quote', form);
      setState('success');
      setForm({ full_name:'', email:'', company:'', phone:'', business_type:'', message:'' });
    } catch { setState('error'); }
  };

  return (
    <section id="contact" className="py-28 px-6 bg-navy relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-px bg-plasma-gradient opacity-20" />
      <div className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 100%, rgba(191,0,255,0.06) 0%, transparent 70%)' }} />

      <div className="max-w-3xl mx-auto" ref={ref}>
        <div className={`text-center mb-12 transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="section-label mb-4">{t('contact.badge')}</div>
          <h2 className="font-display font-bold text-3xl md:text-5xl text-ghost mb-4">
            {t('contact.title')}
          </h2>
          <p className="text-muted">{t('contact.subtitle')}</p>
        </div>

        <div className={`glass-card p-8 md:p-10 transition-all duration-700 delay-200
          ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>

          {state === 'success' ? (
            <div className="text-center py-12">
              <CheckCircle size={56} className="text-cyan mx-auto mb-4" />
              <h3 className="font-display font-semibold text-lg text-ghost mb-2">{t('contact.form.success')}</h3>
              <button onClick={() => setState('idle')} className="neon-btn-outline text-xs mt-4 px-4 py-2">
                Send Another
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="section-label text-xs mb-2 block">{t('contact.form.name')} *</label>
                  <input className="input-field" value={form.full_name} required
                    onChange={e => set('full_name', e.target.value)} placeholder="John Doe" />
                </div>
                <div>
                  <label className="section-label text-xs mb-2 block">{t('contact.form.email')} *</label>
                  <input className="input-field" type="email" value={form.email} required
                    onChange={e => set('email', e.target.value)} placeholder="john@company.com" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="section-label text-xs mb-2 block">{t('contact.form.company')}</label>
                  <input className="input-field" value={form.company}
                    onChange={e => set('company', e.target.value)} placeholder="Acme Corp" />
                </div>
                <div>
                  <label className="section-label text-xs mb-2 block">{t('contact.form.phone')}</label>
                  <input className="input-field" value={form.phone}
                    onChange={e => set('phone', e.target.value)} placeholder="+20 10 0000 0000" />
                </div>
              </div>
              <div>
                <label className="section-label text-xs mb-2 block">{t('contact.form.businessType')}</label>
                <input className="input-field" value={form.business_type}
                  onChange={e => set('business_type', e.target.value)} placeholder="e.g. Real Estate, Healthcare, Retail..." />
              </div>
              <div>
                <label className="section-label text-xs mb-2 block">{t('contact.form.message')} *</label>
                <textarea className="input-field resize-none h-32" value={form.message} required
                  onChange={e => set('message', e.target.value)}
                  placeholder="Tell us about your business, goals, and what you're looking for..." />
              </div>

              {state === 'error' && (
                <p className="text-alert text-xs font-mono">{t('contact.form.error')}</p>
              )}

              <button type="submit" disabled={state === 'loading'}
                className="neon-btn w-full flex items-center justify-center gap-2 py-4 text-base disabled:opacity-60">
                <Send size={16} />
                {state === 'loading' ? t('contact.form.submitting') : t('contact.form.submit')}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

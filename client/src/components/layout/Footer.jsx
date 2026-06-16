import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="bg-navy border-t border-cyan/10 py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
          <div>
            <div className="font-display font-bold text-xl tracking-wider mb-3">
              <span className="text-cyan">Web</span><span className="text-ghost">Craft</span><span className="text-plasma">.</span>
            </div>
            <p className="text-muted text-sm leading-relaxed max-w-xs">
              Premium digital presence management for brands that demand excellence.
            </p>
          </div>
          <div>
            <h4 className="section-label mb-4">Navigation</h4>
            <div className="space-y-2">
              {['services','howItWorks','portfolio','contact'].map(k => (
                <a key={k} href={`#${k}`}
                  className="block text-muted hover:text-cyan text-sm transition-colors">
                  {t(`nav.${k}`)}
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="section-label mb-4">Account</h4>
            <div className="space-y-2">
              <Link to="/login"    className="block text-muted hover:text-cyan text-sm transition-colors">{t('nav.login')}</Link>
              <Link to="/register" className="block text-muted hover:text-cyan text-sm transition-colors">{t('nav.getStarted')}</Link>
              <Link to="/admin/login" className="block text-muted hover:text-plasma text-sm transition-colors">Admin Portal</Link>
            </div>
          </div>
        </div>
        <div className="border-t border-cyan/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-dim text-xs font-mono">© {new Date().getFullYear()} nexus. All rights reserved.</p>
          <p className="text-dim text-xs font-mono">Built with precision. Managed with care.</p>
        </div>
      </div>
    </footer>
  );
}

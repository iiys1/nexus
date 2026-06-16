import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { Menu, X, Globe } from 'lucide-react';

const NAV_LINKS = ['home','services','howItWorks','portfolio','contact'];

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate  = useNavigate();
  const [scrolled,  setScrolled]  = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleLang = () => {
    const next = i18n.language === 'en' ? 'ar' : 'en';
    i18n.changeLanguage(next);
    localStorage.setItem('lang', next);
    document.documentElement.dir  = next === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = next;
  };

  const scrollTo = (id) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    else navigate('/#' + id);
  };

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
      scrolled ? 'bg-void/90 backdrop-blur-md border-b border-cyan/10' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="font-display font-bold text-xl tracking-wider">
          <span className="text-cyan">Nexus</span><span className="text-ghost"></span>
          <span className="text-plasma">.</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map(key => (
            <button key={key} onClick={() => scrollTo(key)}
              className="font-mono text-xs tracking-widest uppercase text-muted hover:text-cyan transition-colors duration-200">
              {t(`nav.${key === 'howItWorks' ? 'howItWorks' : key}`)}
            </button>
          ))}
        </div>

        {/* Right side actions */}
        <div className="hidden md:flex items-center gap-4">
          {/* Language toggle */}
          <button onClick={toggleLang}
            className="flex items-center gap-1.5 text-muted hover:text-cyan transition-colors text-xs font-mono tracking-wider">
            <Globe size={14} />
            {i18n.language === 'en' ? 'العربية' : 'English'}
          </button>

          {user ? (
            <>
              <Link to={user.role === 'admin' ? '/admin' : '/dashboard'}
                className="neon-btn-outline text-xs py-2">
                {t('nav.dashboard')}
              </Link>
              <button onClick={handleLogout}
                className="text-muted hover:text-alert text-xs font-mono tracking-wider transition-colors">
                {t('nav.logout')}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="neon-btn-outline text-xs py-2">{t('nav.login')}</Link>
              <Link to="/register" className="neon-btn text-xs py-2">{t('nav.getStarted')}</Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button className="md:hidden text-ghost" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-navy/95 backdrop-blur-md border-t border-cyan/10 px-6 py-6 space-y-4 animate-slide-up">
          {NAV_LINKS.map(key => (
            <button key={key} onClick={() => scrollTo(key)}
              className="block w-full text-start font-mono text-xs tracking-widest uppercase text-muted hover:text-cyan py-2 transition-colors">
              {t(`nav.${key}`)}
            </button>
          ))}
          <div className="pt-4 border-t border-cyan/10 flex flex-col gap-3">
            <button onClick={toggleLang}
              className="flex items-center gap-1.5 text-muted text-xs font-mono">
              <Globe size={14}/> {i18n.language === 'en' ? 'العربية' : 'English'}
            </button>
            {user ? (
              <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="neon-btn text-center text-xs">{t('nav.dashboard')}</Link>
            ) : (
              <>
                <Link to="/login" className="neon-btn-outline text-center text-xs py-2">{t('nav.login')}</Link>
                <Link to="/register" className="neon-btn text-center text-xs">{t('nav.getStarted')}</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

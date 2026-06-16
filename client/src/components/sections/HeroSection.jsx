import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ChevronDown } from 'lucide-react';

export default function HeroSection() {
  const { t } = useTranslation();
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext('2d');
    let animId;

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Particle system
    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.5 + 0.1,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Connection lines
      particles.forEach((p, i) => {
        particles.slice(i + 1).forEach(q => {
          const dx = p.x - q.x, dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(0,245,255,${0.08 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        });
      });

      // Particles
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,245,255,${p.alpha})`;
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);

  const scrollToServices = () => {
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-void">
      {/* Animated canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 z-0" />

      {/* Grid overlay */}
      <div className="absolute inset-0 grid-bg z-0 opacity-40" />

      {/* Radial glow */}
      <div className="absolute inset-0 z-0"
        style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(0,245,255,0.06) 0%, transparent 70%)' }} />

      {/* Corner decorations */}
      <div className="absolute top-24 left-8 w-24 h-24 border-t-2 border-l-2 border-cyan/20 z-0" />
      <div className="absolute top-24 right-8 w-24 h-24 border-t-2 border-r-2 border-plasma/20 z-0" />
      <div className="absolute bottom-16 left-8 w-24 h-24 border-b-2 border-l-2 border-plasma/20 z-0" />
      <div className="absolute bottom-16 right-8 w-24 h-24 border-b-2 border-r-2 border-cyan/20 z-0" />

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-full border border-cyan/20 bg-cyan/5">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" />
          <span className="section-label text-xs">{t('hero.badge')}</span>
        </div>

        {/* Main title */}
        <h1 className="font-display font-black leading-tight mb-6">
          <div className="text-3xl md:text-5xl lg:text-6xl text-ghost/60 mb-1">{t('hero.title1')}</div>
          <div className="text-5xl md:text-7xl lg:text-8xl animate-glow bg-neon-gradient bg-clip-text text-transparent pb-2">
            {t('hero.title2')}
          </div>
          <div className="text-3xl md:text-5xl lg:text-6xl text-ghost/60">{t('hero.title3')}</div>
        </h1>

        {/* Subtitle */}
        <p className="text-muted text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-10">
          {t('hero.subtitle')}
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <a href="#contact" className="neon-btn inline-flex items-center gap-2 justify-center">
            {t('hero.cta1')} <ArrowRight size={16} />
          </a>
          <a href="#portfolio" className="neon-btn-outline inline-flex items-center gap-2 justify-center">
            {t('hero.cta2')}
          </a>
        </div>

        {/* Stats */}
        <div className="flex justify-center gap-12">
          {[
            { value: '50+',   label: t('hero.stat1') },
            { value: '99.9%', label: t('hero.stat2') },
            { value: '24/7',  label: t('hero.stat3') },
          ].map((s, i) => (
            <div key={i} className="text-center">
              <div className="font-display font-bold text-2xl md:text-3xl text-cyan mb-1">{s.value}</div>
              <div className="section-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <button onClick={scrollToServices}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 text-muted hover:text-cyan transition-colors animate-bounce">
        <ChevronDown size={24} />
      </button>
    </section>
  );
}

import { useTranslation } from 'react-i18next';
import { useInView } from 'react-intersection-observer';
import { ExternalLink } from 'lucide-react';

// Placeholder portfolio items
const PROJECTS = [
  { title: 'NovaTech Solutions',   tag: 'Technology',   color: '#00F5FF', desc: 'Corporate tech company with interactive product showcase and client portal.' },
  { title: 'Luxe Interiors',       tag: 'Interior Design', color: '#BF00FF', desc: 'High-end interior design studio with immersive gallery and booking system.' },
  { title: 'AlRashid Group',       tag: 'Conglomerate', color: '#FF006E', desc: 'Multi-division corporate site with Arabic/English bilingual support.' },
  { title: 'PulseHealth Clinics',  tag: 'Healthcare',   color: '#00F5FF', desc: 'Medical group with appointment booking, patient info and branch locator.' },
  { title: 'Orbit Logistics',      tag: 'Logistics',    color: '#BF00FF', desc: 'Freight tracking platform with real-time shipment status dashboards.' },
  { title: 'Fusion Hospitality',   tag: 'Hotels',       color: '#FF006E', desc: 'Boutique hotel chain with reservation engine and virtual room tours.' },
];

export default function PortfolioSection() {
  const { t }  = useTranslation();
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });

  return (
    <section id="portfolio" className="py-28 px-6 bg-void relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-px bg-neon-gradient opacity-20" />

      <div className="max-w-7xl mx-auto" ref={ref}>
        <div className={`text-center mb-16 transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="section-label mb-4">Our Work</div>
          <h2 className="font-display font-bold text-3xl md:text-5xl text-ghost mb-4">
            Brands We've Built Online
          </h2>
          <p className="text-muted max-w-xl mx-auto">
            Every site is custom-built from scratch. Here's a glimpse of the digital worlds we've created.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PROJECTS.map((p, i) => (
            <div key={i}
              className={`glass-card overflow-hidden group cursor-default transition-all duration-700
                hover:border-current hover:scale-[1.02]
                ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
              style={{ transitionDelay: `${i * 80}ms`, borderColor: `${p.color}22` }}>

              {/* Fake browser preview */}
              <div className="h-44 relative overflow-hidden"
                style={{ background: `linear-gradient(135deg, #0A0A1F 0%, ${p.color}11 100%)` }}>
                {/* Browser chrome */}
                <div className="absolute top-0 inset-x-0 h-7 bg-glass/80 flex items-center px-3 gap-1.5">
                  {['#FF006E','#BF00FF','#00F5FF'].map((c,j) => (
                    <div key={j} className="w-2 h-2 rounded-full" style={{ background: c, opacity: 0.6 }} />
                  ))}
                  <div className="flex-1 mx-3 h-3.5 rounded bg-void/60 flex items-center px-2">
                    <div className="h-1.5 w-1.5 rounded-full mr-1" style={{ background: p.color, opacity: 0.6 }} />
                    <div className="h-1 flex-1 rounded bg-white/10" />
                  </div>
                </div>
                {/* Grid decoration */}
                <div className="absolute inset-0 mt-7 grid-bg opacity-40" />
                <div className="absolute inset-0 mt-7 flex items-center justify-center">
                  <div className="font-display font-bold text-2xl opacity-10" style={{ color: p.color }}>
                    {p.title.split(' ')[0]}
                  </div>
                </div>
                {/* Glow */}
                <div className="absolute bottom-0 inset-x-0 h-20"
                  style={{ background: `linear-gradient(transparent, ${p.color}15)` }} />
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-display font-semibold text-sm text-ghost">{p.title}</h3>
                  <ExternalLink size={14} className="text-muted group-hover:text-cyan transition-colors flex-shrink-0 mt-0.5" />
                </div>
                <div className="inline-block mb-3 px-2 py-0.5 rounded text-xs font-mono"
                  style={{ background: `${p.color}15`, color: p.color }}>
                  {p.tag}
                </div>
                <p className="text-muted text-xs leading-relaxed">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

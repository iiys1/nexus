import { useTranslation } from 'react-i18next';
import { useInView } from 'react-intersection-observer';
import { Palette, Globe, Settings, Search, Headphones, Shield } from 'lucide-react';

const ICONS = [Palette, Globe, Settings, Search, Headphones, Shield];
const KEYS  = ['design','domain','management','seo','support','security'];

export default function ServicesSection() {
  const { t } = useTranslation();
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });

  return (
    <section id="services" className="py-28 px-6 bg-void relative overflow-hidden">
      {/* BG accent */}
      <div className="absolute top-0 inset-x-0 h-px bg-neon-gradient opacity-20" />
      <div className="absolute -top-40 right-0 w-80 h-80 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(191,0,255,0.08) 0%, transparent 70%)' }} />

      <div className="max-w-7xl mx-auto" ref={ref}>
        {/* Header */}
        <div className={`text-center mb-16 transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="section-label mb-4">{t('services.badge')}</div>
          <h2 className="font-display font-bold text-3xl md:text-5xl text-ghost mb-4">
            {t('services.title')}
          </h2>
          <p className="text-muted max-w-xl mx-auto">{t('services.subtitle')}</p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {KEYS.map((key, i) => {
            const Icon = ICONS[i];
            const isAccent = i === 2; // highlight one card
            return (
              <div key={key}
                className={`glass-card p-7 group hover:border-cyan/30 transition-all duration-500 cursor-default
                  ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
                style={{ transitionDelay: `${i * 80}ms` }}>
                {/* Icon */}
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5
                  ${isAccent
                    ? 'bg-neon-gradient'
                    : 'bg-glass border border-cyan/20 group-hover:border-cyan/40 transition-colors'}`}>
                  <Icon size={22} className={isAccent ? 'text-void' : 'text-cyan'} />
                </div>
                <h3 className="font-display font-semibold text-base text-ghost mb-3">
                  {t(`services.items.${key}.title`)}
                </h3>
                <p className="text-muted text-sm leading-relaxed">
                  {t(`services.items.${key}.desc`)}
                </p>
                {/* Bottom line on hover */}
                <div className="mt-5 h-px bg-neon-gradient opacity-0 group-hover:opacity-30 transition-opacity duration-300" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

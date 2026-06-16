import { useTranslation } from 'react-i18next';
import { useInView } from 'react-intersection-observer';
import { useEffect, useRef, useState } from 'react';
import { FileText, Phone, Palette, Rocket, Settings } from 'lucide-react';

const STEPS = [
  { key: '1', icon: FileText, color: '#00F5FF', side: 'left'  },
  { key: '2', icon: Phone,    color: '#BF00FF', side: 'right' },
  { key: '3', icon: Palette,  color: '#00F5FF', side: 'left'  },
  { key: '4', icon: Rocket,   color: '#BF00FF', side: 'right' },
  { key: '5', icon: Settings, color: '#00F5FF', side: 'left'  },
];

// Individual step — title on one side, description on the other
function StepRow({ step, index, t, totalSteps }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.25 });
  const Icon = step.icon;
  const isLeft = step.side === 'left';
  const glow = `0 0 28px ${step.color}55`;

  const TitleCard = ({ animate, direction }) => (
    <div
      className={`glass-card p-6 w-full transition-all duration-700 group cursor-default
        ${animate
          ? 'opacity-100 translate-x-0 translate-y-0'
          : direction === 'left'
            ? 'opacity-0 -translate-x-12'
            : 'opacity-0 translate-x-12'
        }`}
      style={{
        transitionDelay: `${index * 80}ms`,
        boxShadow: animate ? glow : 'none',
        borderColor: animate ? `${step.color}30` : undefined,
      }}
    >
      {/* Icon */}
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 border transition-all duration-300 group-hover:scale-110"
        style={{ borderColor: `${step.color}40`, background: `${step.color}12` }}
      >
        <Icon size={20} style={{ color: step.color }} />
      </div>

      {/* Step badge */}
      <div className="flex items-center gap-2 mb-3">
        <span
          className="font-mono text-xs font-bold px-2 py-0.5 rounded border"
          style={{ color: step.color, borderColor: `${step.color}40`, background: `${step.color}12` }}
        >
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="section-label text-xs">Step</span>
      </div>

      {/* Title — big and prominent */}
      <h3 className="font-display font-bold text-lg text-ghost leading-snug">
        {t(`howItWorks.steps.${step.key}.title`)}
      </h3>

      {/* Animated bottom line */}
      <div
        className="mt-4 h-px transition-all duration-500 opacity-0 group-hover:opacity-100"
        style={{ background: `linear-gradient(90deg, ${step.color}, transparent)` }}
      />
    </div>
  );

  const DescCard = ({ animate, direction }) => (
    <div
      className={`glass-card p-6 w-full transition-all duration-700 group cursor-default
        ${animate
          ? 'opacity-100 translate-x-0 translate-y-0'
          : direction === 'left'
            ? 'opacity-0 -translate-x-12'
            : 'opacity-0 translate-x-12'
        }`}
      style={{
        transitionDelay: `${index * 80 + 80}ms`,
        borderColor: animate ? `${step.color}18` : undefined,
      }}
    >
      <p className="text-muted text-sm leading-relaxed">
        {t(`howItWorks.steps.${step.key}.desc`)}
      </p>

      {/* Animated bottom line — reversed direction */}
      <div
        className="mt-4 h-px transition-all duration-500 opacity-0 group-hover:opacity-60"
        style={{ background: `linear-gradient(90deg, transparent, ${step.color})` }}
      />
    </div>
  );

  return (
    <div ref={ref} className="relative grid grid-cols-1 md:grid-cols-[1fr_72px_1fr] items-center gap-4 md:gap-0">

      {/* ── LEFT SIDE ── */}
      <div className="px-0 md:pe-6">
        {isLeft
          ? <TitleCard animate={inView} direction="left" />
          : <DescCard  animate={inView} direction="left" />
        }
      </div>

      {/* ── CENTER: node + vertical connector ── */}
      <div className="hidden md:flex flex-col items-center relative" style={{ minHeight: '120px' }}>

        {/* Top connector — comes from previous node */}
        {index > 0 && (
          <div
            className="w-px flex-1 min-h-[24px] transition-all duration-1000"
            style={{
              background: inView
                ? `linear-gradient(to bottom, ${STEPS[index - 1].color}80, ${step.color}80)`
                : 'transparent',
              transitionDelay: `${index * 80}ms`,
            }}
          />
        )}

        {/* Node bubble */}
        <div
          className={`relative z-10 w-14 h-14 rounded-full border-2 flex items-center justify-center flex-shrink-0
            transition-all duration-700
            ${inView ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}
          style={{
            transitionDelay: `${index * 80 + 40}ms`,
            borderColor: step.color,
            background: `radial-gradient(circle, ${step.color}22, #050510)`,
            boxShadow: inView ? `0 0 24px ${step.color}55, 0 0 48px ${step.color}22` : 'none',
          }}
        >
          <span className="font-display font-bold text-base" style={{ color: step.color }}>
            {index + 1}
          </span>

          {/* Ping ring */}
          {inView && (
            <div
              className="absolute inset-0 rounded-full animate-ping opacity-[0.15]"
              style={{ background: step.color }}
            />
          )}
        </div>

        {/* Bottom connector — travels to next node */}
        {index < totalSteps - 1 && (
          <div
            className="w-px flex-1 min-h-[24px] transition-all duration-1000"
            style={{
              background: inView
                ? `linear-gradient(to bottom, ${step.color}80, ${STEPS[index + 1].color}40)`
                : 'transparent',
              transitionDelay: `${index * 80 + 120}ms`,
            }}
          />
        )}
      </div>

      {/* ── RIGHT SIDE ── */}
      <div className="px-0 md:ps-6">
        {isLeft
          ? <DescCard  animate={inView} direction="right" />
          : <TitleCard animate={inView} direction="right" />
        }
      </div>

      {/* Mobile step badge */}
      <div
        className="md:hidden absolute -start-1 top-5 w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-display font-bold"
        style={{ borderColor: step.color, color: step.color, background: '#050510', boxShadow: `0 0 10px ${step.color}44` }}
      >
        {index + 1}
      </div>

    </div>
  );
}

// Animated SVG line that draws itself between all nodes as section comes into view
function AnimatedSpine({ inView }) {
  return (
    <svg
      className="absolute left-1/2 top-0 -translate-x-1/2 hidden md:block pointer-events-none"
      style={{ width: 2, height: '100%', zIndex: 0 }}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="spineGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#00F5FF" stopOpacity="0" />
          <stop offset="20%"  stopColor="#00F5FF" stopOpacity="0.6" />
          <stop offset="50%"  stopColor="#BF00FF" stopOpacity="0.6" />
          <stop offset="80%"  stopColor="#00F5FF" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#00F5FF" stopOpacity="0" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
          <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <line
        x1="1" y1="0" x2="1" y2="100%"
        stroke="url(#spineGrad)"
        strokeWidth="2"
        filter="url(#glow)"
        strokeDasharray="100%"
        strokeDashoffset={inView ? '0%' : '100%'}
        style={{ transition: 'stroke-dashoffset 2s ease-in-out' }}
      />
    </svg>
  );
}

export default function HowItWorksSection() {
  const { t } = useTranslation();
  const { ref: headerRef, inView: headerInView } = useInView({ triggerOnce: true, threshold: 0.1 });
  const { ref: sectionRef, inView: sectionInView } = useInView({ triggerOnce: true, threshold: 0.05 });

  return (
    <section id="howItWorks" className="py-28 px-6 bg-navy relative overflow-hidden">
      {/* Top/bottom accent lines */}
      <div className="absolute top-0 inset-x-0 h-px bg-plasma-gradient opacity-20" />
      <div className="absolute bottom-0 inset-x-0 h-px bg-neon-gradient opacity-10" />

      {/* Background glows */}
      <div className="absolute -bottom-40 -left-20 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(0,245,255,0.05) 0%, transparent 70%)' }} />
      <div className="absolute -top-40 -right-20 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(191,0,255,0.05) 0%, transparent 70%)' }} />

      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div
          ref={headerRef}
          className={`text-center mb-20 transition-all duration-700 ${headerInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
        >
          <div className="section-label mb-4">{t('howItWorks.badge')}</div>
          <h2 className="font-display font-bold text-3xl md:text-5xl text-ghost mb-4">
            {t('howItWorks.title')}
          </h2>
          <p className="text-muted max-w-xl mx-auto">{t('howItWorks.subtitle')}</p>
        </div>

        {/* Steps container — spine line runs through the center column */}
        <div ref={sectionRef} className="relative">
          <AnimatedSpine inView={sectionInView} />

          <div className="space-y-6 relative z-10">
            {STEPS.map((step, i) => (
              <StepRow
                key={step.key}
                step={step}
                index={i}
                t={t}
                totalSteps={STEPS.length}
              />
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void:    '#050510',
        navy:    '#0A0A1F',
        glass:   '#1A1A2E',
        cyan:    '#00F5FF',
        plasma:  '#BF00FF',
        alert:   '#FF006E',
        ghost:   '#E8E8FF',
        muted:   '#9999CC',
        dim:     '#4444AA',
      },
      fontFamily: {
        display: ['Orbitron', 'monospace'],
        body:    ['Inter', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'grid-pattern': "linear-gradient(rgba(0,245,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.03) 1px, transparent 1px)",
        'neon-gradient': 'linear-gradient(135deg, #00F5FF, #BF00FF)',
        'plasma-gradient': 'linear-gradient(135deg, #BF00FF, #FF006E)',
      },
      backgroundSize: { 'grid': '50px 50px' },
      animation: {
        'pulse-cyan': 'pulseCyan 3s ease-in-out infinite',
        'float':      'float 6s ease-in-out infinite',
        'glow':       'glow 2s ease-in-out infinite alternate',
        'slide-up':   'slideUp 0.5s ease-out',
        'fade-in':    'fadeIn 0.4s ease-out',
      },
      keyframes: {
        pulseCyan: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(0,245,255,0.3)' },
          '50%':      { boxShadow: '0 0 40px rgba(0,245,255,0.7)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-20px)' },
        },
        glow: {
          from: { textShadow: '0 0 10px #00F5FF, 0 0 20px #00F5FF' },
          to:   { textShadow: '0 0 20px #BF00FF, 0 0 40px #BF00FF' },
        },
        slideUp: {
          from: { opacity: 0, transform: 'translateY(20px)' },
          to:   { opacity: 1, transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: 0 },
          to:   { opacity: 1 },
        },
      },
      boxShadow: {
        'cyan':   '0 0 20px rgba(0,245,255,0.3)',
        'plasma': '0 0 20px rgba(191,0,255,0.3)',
        'glass':  '0 8px 32px rgba(0,0,0,0.4)',
      },
    },
  },
  plugins: [],
};

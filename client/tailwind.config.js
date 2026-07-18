/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{jsx,js}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'var(--color-primary)',
          light: 'var(--color-primary-light)',
          dark: 'var(--color-primary-dark)',
          glow: 'var(--color-primary-glow)',
          50:  'var(--color-primary-light)',
          100: 'var(--color-primary-light)',
          200: 'var(--color-primary-light)',
          300: 'var(--color-primary-light)',
          450: 'var(--color-primary-light)',
        },
        // Dark theme tokens — near-black zinc (matches the product page)
        dark: {
          bg:      '#09090B',
          card:    '#111113',
          surface: '#18181B',
          border:  'rgba(255,255,255,0.07)',
          hover:   'rgba(255,255,255,0.05)',
        },
        accent: {
          purple: '#8B5CF6',
          cyan:   '#06B6D4',
          violet: '#A78BFA',
        },
        success:  'var(--color-success)',
        warning:  'var(--color-warning)',
        danger:   'var(--color-danger)',
        info:     'var(--color-info)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'sm':    '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        'md':    '0 4px 16px rgba(0,0,0,0.08)',
        'lg':    '0 8px 32px rgba(0,0,0,0.12)',
        'xl':    '0 16px 48px rgba(0,0,0,0.16)',
        'glow':  '0 0 40px rgba(139,92,246,0.16)',
        'glow-sm': '0 0 20px rgba(139,92,246,0.10)',
        'glow-blue': '0 0 30px rgba(99,102,241,0.22)',
        'card':  '0 2px 8px rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.04)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      animation: {
        'slide-in':    'slideIn 0.3s ease-out',
        'fade-up':     'fadeUp 0.4s ease-out',
        'fade-in':     'fadeIn 0.3s ease-out',
        'pulse-slow':  'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer':     'shimmer 2s infinite',
        'float':       'float 6s ease-in-out infinite',
        'glow-pulse':  'glowPulse 3s ease-in-out infinite',
      },
      keyframes: {
        slideIn: {
          '0%':   { transform: 'translateX(-12px)', opacity: '0' },
          '100%': { transform: 'translateX(0)',      opacity: '1' },
        },
        fadeUp: {
          '0%':   { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.6' },
          '50%':      { opacity: '1' },
        },
      },
      transitionDuration: {
        '200': '200ms',
      },
      backgroundImage: {
        'gradient-premium': 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
        'gradient-blue':    'linear-gradient(135deg, #7C3AED 0%, #6366F1 100%)',
        'gradient-dark':    'linear-gradient(135deg, #09090B 0%, #111113 100%)',
      },
    },
  },
  plugins: [],
};

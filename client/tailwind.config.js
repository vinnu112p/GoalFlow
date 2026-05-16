/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{jsx,js}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Light theme tokens
        primary: {
          DEFAULT: '#4A7BFF',
          light: '#EEF3FF',
          dark: '#3461E5',
          50:  '#f0f5ff',
          100: '#dde8ff',
          200: '#c3d4ff',
          300: '#9ab6ff',
          400: '#6d8eff',
          500: '#4A7BFF',
          600: '#3461E5',
          700: '#2a4fc0',
          800: '#1e3a94',
          900: '#152b72',
        },
        // Dark theme tokens
        dark: {
          bg:      '#0B1020',
          card:    '#111827',
          surface: '#1a2235',
          border:  'rgba(255,255,255,0.08)',
          hover:   'rgba(255,255,255,0.05)',
        },
        accent: {
          purple: '#A855F7',
          cyan:   '#06B6D4',
          violet: '#C084FC',
        },
        success:  '#4CD964',
        warning:  '#FF8A5B',
        danger:   '#FF5E5E',
        info:     '#4DA8FF',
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
        'glow':  '0 0 40px rgba(168,85,247,0.18)',
        'glow-sm': '0 0 20px rgba(168,85,247,0.12)',
        'glow-blue': '0 0 30px rgba(74,123,255,0.25)',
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
        'gradient-premium': 'linear-gradient(135deg, #A855F7 0%, #06B6D4 100%)',
        'gradient-blue':    'linear-gradient(135deg, #4A7BFF 0%, #4DA8FF 100%)',
        'gradient-dark':    'linear-gradient(135deg, #0B1020 0%, #111827 100%)',
      },
    },
  },
  plugins: [],
};

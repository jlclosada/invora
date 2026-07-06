/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef3ff',
          100: '#e0e9ff',
          200: '#c7d6fe',
          300: '#a5b9fc',
          400: '#8093f8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
        },
        ink: {
          50: '#f6f6f7',
          100: '#e2e3e6',
          200: '#c5c7cd',
          300: '#a0a4ad',
          400: '#787d8a',
          500: '#5c616e',
          600: '#494d58',
          700: '#3b3e47',
          800: '#26282f',
          900: '#17181d',
          950: '#0b0c0f',
        },
      },
      fontFamily: {
        sans: [
          'Inter var',
          'Inter',
          'SF Pro Display',
          '-apple-system',
          'system-ui',
          'sans-serif',
        ],
        display: [
          'Inter var',
          'Inter',
          'SF Pro Display',
          '-apple-system',
          'sans-serif',
        ],
      },
      letterSpacing: {
        tightest: '-0.055em',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        glow: '0 0 60px -15px rgba(99, 102, 241, 0.45)',
        'glow-lg': '0 0 120px -20px rgba(99, 102, 241, 0.55)',
        soft: '0 1px 2px rgba(16, 24, 40, 0.04), 0 8px 24px -8px rgba(16, 24, 40, 0.12)',
        card: '0 1px 3px rgba(16, 24, 40, 0.05), 0 20px 40px -24px rgba(16, 24, 40, 0.25)',
        float: '0 20px 60px -20px rgba(16, 24, 40, 0.28)',
      },
      backgroundImage: {
        mesh: 'radial-gradient(at 20% 20%, rgba(99,102,241,0.18) 0px, transparent 55%), radial-gradient(at 80% 15%, rgba(168,85,247,0.16) 0px, transparent 50%), radial-gradient(at 55% 85%, rgba(56,189,248,0.14) 0px, transparent 50%)',
        grid: 'linear-gradient(to right, rgba(16,24,40,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(16,24,40,0.045) 1px, transparent 1px)',
        shine:
          'linear-gradient(110deg, transparent 25%, rgba(255,255,255,0.55) 50%, transparent 75%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'gradient-x': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
        blob: {
          '0%, 100%': { transform: 'translate(0,0) scale(1)' },
          '33%': { transform: 'translate(30px,-30px) scale(1.1)' },
          '66%': { transform: 'translate(-20px,20px) scale(0.95)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22,1,0.36,1) both',
        float: 'float 6s ease-in-out infinite',
        'gradient-x': 'gradient-x 8s ease infinite',
        shimmer: 'shimmer 2.5s infinite',
        'spin-slow': 'spin-slow 18s linear infinite',
        blob: 'blob 18s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

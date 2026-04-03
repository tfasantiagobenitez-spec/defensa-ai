/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#070b15',
          900: '#0a0e1a',
          800: '#0f1629',
          750: '#111c31',
          700: '#141d36',
          600: '#1a2540',
          500: '#1e2d4a',
          400: '#243454',
        },
        cyber: { 500: '#00d4ff', 400: '#33dbff', 300: '#66e5ff', 200: '#99eeff' },
        tactical: { 500: '#00ff88', 400: '#33ff9e', 300: '#66ffb4' },
        danger: { 600: '#cc2e26', 500: '#ff3b30', 400: '#ff6259' },
        caution: { 500: '#ffa500', 400: '#ffb733' },
        warning: { 500: '#ffd60a' },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Space Mono"', 'Courier New', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'blink': 'blink 1s step-end infinite',
        'slide-in-right': 'slideInRight 0.25s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
        'spin-slow': 'spin 3s linear infinite',
        'ping-slow': 'ping 2s cubic-bezier(0,0,0.2,1) infinite',
      },
      keyframes: {
        blink: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0' } },
        slideInRight: { from: { transform: 'translateX(20px)', opacity: '0' }, to: { transform: 'translateX(0)', opacity: '1' } },
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
      },
      boxShadow: {
        'glow-cyan': '0 0 10px rgba(0,212,255,0.4), 0 0 20px rgba(0,212,255,0.2)',
        'glow-green': '0 0 10px rgba(0,255,136,0.4), 0 0 20px rgba(0,255,136,0.2)',
        'glow-red': '0 0 10px rgba(255,59,48,0.4), 0 0 20px rgba(255,59,48,0.2)',
        'inner-navy': 'inset 0 1px 3px rgba(0,0,0,0.5)',
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#e8f5e9',
          100: '#c8e6c9',
          200: '#a5d6a7',
          300: '#81c784',
          400: '#66bb6a',
          500: '#1B7A3E', // main green
          600: '#166334',
          700: '#12522A',
          800: '#0e4020',
          900: '#0a2f17',
        },
        secondary: {
          50:  '#e3f2fd',
          100: '#bbdefb',
          200: '#90caf9',
          300: '#64b5f6',
          400: '#42a5f5',
          500: '#1565C0', // deep blue
          600: '#1255a0',
          700: '#0e4480',
          800: '#0a3360',
          900: '#062240',
        },
        accent: {
          50:  '#fff8e1',
          100: '#ffecb3',
          200: '#ffe082',
          300: '#ffd54f',
          400: '#ffca28',
          500: '#F4A826', // warm orange
          600: '#e09820',
          700: '#c5841a',
          800: '#aa7014',
          900: '#8f5c0e',
        },
        gold: '#D4AF37',
      },
      fontFamily: {
        sans:  ['Outfit', 'system-ui', 'sans-serif'],
        arabic: ['Noto Sans Arabic', 'sans-serif'],
        display: ['Playfair Display', 'serif'],
      },
      boxShadow: {
        card:   '0 2px 16px rgba(0,0,0,0.08)',
        'card-hover': '0 8px 32px rgba(0,0,0,0.14)',
        nav:    '0 2px 20px rgba(0,0,0,0.10)',
      },
    },
  },
  plugins: [],
}

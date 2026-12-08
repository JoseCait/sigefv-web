/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        maxi: { 50: '#fff5ec', 100: '#ffe6d3', 200: '#ffcba3', 300: '#ffab6b', 400: '#f68a3a', 500: '#ee7518', 600: '#ea680c', 700: '#c9550a', 800: '#a24509', 900: '#7a350a' },
        sun: { 300: '#ffe27a', 400: '#ffd23f', 500: '#ffc400' },
        ink: { 900: '#16213a', 700: '#34405a', 500: '#66708a', 300: '#b6bccb', 200: '#e3e6ee', 100: '#f1f3f7', 50: '#f8f9fb' }, navy: { 500: '#3b5fb5', 700: '#24418a', 900: '#16213a' },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Inter Variable"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(28,21,23,.05), 0 8px 24px rgba(28,21,23,.07)',
        lift: '0 2px 4px rgba(28,21,23,.06), 0 18px 40px rgba(234,104,12,.22)',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-14px)' } },
        drift: { '0%': { transform: 'translateX(-10%)' }, '100%': { transform: 'translateX(110%)' } },
        shine: { '0%': { transform: 'translateX(-120%)' }, '100%': { transform: 'translateX(220%)' } },
      },
      animation: { float: 'float 6s ease-in-out infinite', drift: 'drift 26s linear infinite', shine: 'shine 2.6s ease-in-out infinite' },
    },
  },
  plugins: [],
}

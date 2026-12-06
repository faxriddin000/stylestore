/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        heritage: {
          obsidian: '#28301C',
          forest: '#323D25',
          gold: '#9A7E3B',
          cream: '#D2CF9A',
          'gold-hover': '#AB8C42',
          border: 'rgba(210, 207, 154, 0.2)',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        cormorant: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        cinzel: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        nav: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      letterSpacing: {
        luxury: '0.18em',
        widest: '0.22em',
        nav: '0.24em',
        brand: '0.28em',
      },
      boxShadow: {
        'heritage-card': '0 12px 28px rgba(154, 126, 59, 0.25)',
        'heritage-glow': '0 0 25px rgba(154, 126, 59, 0.45)',
        'gold-glow': '0 0 25px rgba(154, 126, 59, 0.55)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in': 'fadeIn 0.5s ease-out forwards',
      },
    },
  },
  plugins: [],
}

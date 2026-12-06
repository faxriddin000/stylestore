/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        coffee: {
          espresso: '#141210',
          'espresso-dark': '#0F0D0C',
          dark: '#161311',
          roasted: '#231C16',
          mocha: '#4A3525',
          brown: '#6F4E37',
          caramel: '#8C6239',
          amber: '#A67B5B',
          cappuccino: '#E8DEC8',
          border: '#DFD3C3',
          latte: '#EFE7DC',
          sand: '#F7F2EB',
          cream: '#F4EDE4',
          ivory: '#FAF6F0',
          muted: '#7A6A58',
        },
        luxury: {
          black: '#141210',
          obsidian: '#161311',
          charcoal: '#231C16',
          white: '#FAF6F0',
          bg: '#F4EDE4',
          alabaster: '#F7F2EB',
          stone: '#E8DEC8',
          ivory: '#FAF6F0',
          accent: '#C5A46D',
          'accent-light': '#DFD3C3',
          'accent-dark': '#8C6239',
          text: '#231C16',
          muted: '#7A6A58',
          border: '#DFD3C3',
          card: '#F7F2EB',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Cormorant Garamond"', 'serif'],
        playfair: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Montserrat"', 'Inter', 'system-ui', 'sans-serif'],
        nav: ['"Montserrat"', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      letterSpacing: {
        luxury: '0.15em',
        widest: '0.2em',
        nav: '0.22em',
      },
      boxShadow: {
        luxury: '0 10px 30px -10px rgba(20, 18, 16, 0.08)',
        'luxury-hover': '0 20px 40px -15px rgba(111, 78, 55, 0.22)',
        'luxury-card': '0 8px 30px rgba(111, 78, 55, 0.12)',
        coffee: '0 14px 30px rgba(111, 78, 55, 0.22)',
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
